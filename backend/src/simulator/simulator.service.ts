import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type Anthropic from '@anthropic-ai/sdk';
import { Prisma, SimulationMessage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { ANTHROPIC_CLIENT } from './anthropic-client.provider';
import { Scene, SceneWithTurn, SafetyClassification } from './scene.types';
import {
  buildFallbackScene,
  buildSonnetSystemPrompt,
  CLASSIFY_SAFETY_TOOL,
  HAIKU_MODEL,
  HAIKU_SAFETY_SYSTEM_PROMPT,
  MAX_TURNS,
  PRESENT_SCENE_TOOL,
  PROFESSION_KEY,
  SONNET_MODEL,
} from './prompts';

interface AssistantContent {
  narrative: string;
  choices: { id: string; label: string }[];
  sceneStatus: 'ongoing' | 'final';
}

interface UserChoiceContent {
  choiceId: string;
  label: string;
}

export interface SessionSceneResponse {
  sessionId: string;
  status: 'ongoing' | 'final';
  scene: SceneWithTurn;
}

/**
 * Orquestra o Simulador de Carreira (IA) — única profissão coberta neste
 * corte é "dev_software" (docs/backlog.md), fixada no servidor (nunca
 * aceita como parâmetro do body/query, evitando prompt injection via nome
 * de profissão).
 *
 * Fluxo por cena: Sonnet 5 gera via tool use forçado (`present_scene`) →
 * Haiku 4.5 classifica o `narrative` já gerado (seguro/inseguro para
 * adolescente) → só então persiste e devolve ao caller. Se o classificador
 * marcar inseguro (ou falhar), NUNCA devolve o conteúdo gerado — cai para
 * `buildFallbackScene` e loga o evento em JSON.
 */
@Injectable()
export class SimulatorService {
  private readonly logger = new Logger(SimulatorService.name);

  constructor(
    @Inject(ANTHROPIC_CLIENT) private readonly anthropic: Anthropic,
    private readonly prisma: PrismaService,
    private readonly profiles: ProfilesService,
  ) {}

  /** POST /simulator/sessions — sempre para "dev_software", sempre turno 1. */
  async startSession(userId: string): Promise<SessionSceneResponse> {
    // Reconciliação preguiçosa, mesmo padrão de MeService/AuthContext: a FK
    // simulation_sessions -> profiles não pode falhar se por algum motivo o
    // profile ainda não existir.
    await this.profiles.ensureProfile(userId, { name: 'Usuário' });

    const session = await this.prisma.simulationSession.create({
      data: { userId, professionKey: PROFESSION_KEY, status: 'ongoing' },
    });

    this.logger.log(JSON.stringify({ event: 'simulation_session_started', sessionId: session.id, userId }));

    const openingHistory: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: 'Comece a simulação de um dia de trabalho como Dev de Software (turno 1 de 5).',
      },
    ];

    const scene = await this.generateAndPersistScene(session.id, 1, openingHistory);

    return { sessionId: session.id, status: scene.sceneStatus, scene };
  }

  /** POST /simulator/sessions/:id/messages — { choiceId } validado contra a última cena. */
  async submitChoice(userId: string, sessionId: string, choiceId: string): Promise<SessionSceneResponse> {
    const session = await this.getOwnedSession(userId, sessionId);

    if (session.status !== 'ongoing') {
      throw new BadRequestException('Esta sessão de simulação já foi encerrada.');
    }

    const messages = await this.prisma.simulationMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });

    const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
    if (!lastAssistant) {
      // Não deveria acontecer: startSession sempre persiste a primeira cena
      // antes de devolver a sessão ao cliente.
      throw new InternalServerErrorException('Sessão sem nenhuma cena gerada.');
    }

    const lastScene = lastAssistant.content as unknown as AssistantContent;
    const chosen = lastScene.choices.find((choice) => choice.id === choiceId);
    if (!chosen) {
      throw new BadRequestException('Escolha inválida: não corresponde a nenhuma opção da cena atual.');
    }

    const userChoiceRow = await this.prisma.simulationMessage.create({
      data: {
        sessionId,
        role: 'user',
        content: { choiceId, label: chosen.label } satisfies UserChoiceContent,
        turnNumber: lastAssistant.turnNumber,
      },
    });

    const nextTurnNumber = lastAssistant.turnNumber + 1;
    const history = this.buildAnthropicHistory([...messages, userChoiceRow]);

    const scene = await this.generateAndPersistScene(sessionId, nextTurnNumber, history);

    if (scene.sceneStatus === 'final') {
      await this.prisma.simulationSession.update({
        where: { id: sessionId },
        data: { status: 'final', endedAt: new Date() },
      });
    }

    return { sessionId, status: scene.sceneStatus, scene };
  }

  /** GET /simulator/sessions/:id — estado completo, útil pro front recarregar se der F5 no meio. */
  async getSession(userId: string, sessionId: string) {
    const session = await this.getOwnedSession(userId, sessionId);

    const messages = await this.prisma.simulationMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });

    const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
    const currentScene: SceneWithTurn | null = lastAssistant
      ? { ...(lastAssistant.content as unknown as AssistantContent), turnNumber: lastAssistant.turnNumber }
      : null;

    return {
      sessionId: session.id,
      status: session.status as 'ongoing' | 'final',
      professionKey: session.professionKey,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      currentScene,
      messages: messages.map((message) => ({
        role: message.role as 'assistant' | 'user',
        turnNumber: message.turnNumber,
        content: message.content,
        createdAt: message.createdAt,
      })),
    };
  }

  private async getOwnedSession(userId: string, sessionId: string) {
    const session = await this.prisma.simulationSession.findUnique({ where: { id: sessionId } });
    // 404, não 403: não confirma pra quem não é dono nem que a sessão existe.
    if (!session || session.userId !== userId) {
      throw new NotFoundException('Sessão de simulação não encontrada.');
    }
    return session;
  }

  /**
   * Gera a cena do turno via Sonnet 5, roda o classificador de segurança
   * (Haiku) sobre o `narrative`, aplica o limite de turnos, e SÓ ENTÃO
   * persiste — nunca persiste/devolve o texto do modelo sem passar pelas
   * duas etapas antes.
   */
  private async generateAndPersistScene(
    sessionId: string,
    turnNumber: number,
    history: Anthropic.MessageParam[],
  ): Promise<SceneWithTurn> {
    let scene = await this.generateScene(turnNumber, history);

    // Limite de 5 turnos por sessão: o backend encerra independente do que
    // o modelo disser, mesmo que ele não tenha marcado "final" sozinho.
    if (turnNumber >= MAX_TURNS && scene.sceneStatus !== 'final') {
      scene = { ...scene, sceneStatus: 'final', choices: [] };
    }
    if (scene.sceneStatus === 'final') {
      scene = { ...scene, choices: [] };
    }

    const classification = await this.classifySafety(scene.narrative);
    if (!classification.safe) {
      this.logger.warn(
        JSON.stringify({
          event: 'simulation_scene_flagged_unsafe',
          sessionId,
          turnNumber,
          reason: classification.reason,
        }),
      );
      scene = buildFallbackScene(turnNumber);
    }

    await this.prisma.simulationMessage.create({
      data: {
        sessionId,
        role: 'assistant',
        content: scene as unknown as Prisma.InputJsonValue,
        turnNumber,
      },
    });

    this.logger.log(
      JSON.stringify({ event: 'simulation_scene_generated', sessionId, turnNumber, sceneStatus: scene.sceneStatus }),
    );

    return { ...scene, turnNumber };
  }

  private async generateScene(turnNumber: number, history: Anthropic.MessageParam[]): Promise<Scene> {
    let response: Anthropic.Message;
    try {
      response = await this.anthropic.messages.create({
        model: SONNET_MODEL,
        max_tokens: 1024,
        system: buildSonnetSystemPrompt(turnNumber),
        messages: history,
        tools: [PRESENT_SCENE_TOOL],
        tool_choice: { type: 'tool', name: 'present_scene' },
      });
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'simulation_sonnet_call_failed',
          turnNumber,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      throw new ServiceUnavailableException(
        'Não foi possível gerar a próxima cena da simulação agora. Tente novamente em instantes.',
      );
    }

    return this.extractScene(response, 'present_scene');
  }

  private async classifySafety(narrative: string): Promise<SafetyClassification> {
    try {
      const response = await this.anthropic.messages.create({
        model: HAIKU_MODEL,
        max_tokens: 256,
        system: HAIKU_SAFETY_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: narrative }],
        tools: [CLASSIFY_SAFETY_TOOL],
        tool_choice: { type: 'tool', name: 'classify_content' },
      });

      const toolUse = response.content.find(
        (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use' && block.name === 'classify_content',
      );
      if (!toolUse) throw new Error('Classificador não retornou a tool classify_content.');

      const input = toolUse.input as { safe: boolean; reason: string };
      return { safe: input.safe, reason: input.reason };
    } catch (error) {
      // Fail-safe: falha do classificador é tratada como inseguro — nunca
      // devolvemos conteúdo que não passou pela checagem de segurança.
      this.logger.error(
        JSON.stringify({
          event: 'simulation_haiku_classifier_failed',
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      return { safe: false, reason: 'Falha ao rodar o classificador de segurança (fail-safe).' };
    }
  }

  private extractScene(response: Anthropic.Message, toolName: string): Scene {
    const toolUse = response.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use' && block.name === toolName,
    );
    if (!toolUse) {
      throw new ServiceUnavailableException('O modelo não retornou a cena no formato esperado.');
    }

    const input = toolUse.input as { narrative: string; choices?: { id: string; label: string }[]; sceneStatus: 'ongoing' | 'final' };
    return {
      narrative: input.narrative,
      choices: input.choices ?? [],
      sceneStatus: input.sceneStatus,
    };
  }

  /**
   * Reconstrói o histórico da sessão em `Anthropic.MessageParam[]` a partir
   * das linhas persistidas — SEMPRE texto sintetizado pelo backend a partir
   * de `narrative`/`label` já gerados/validados, nunca texto digitado pelo
   * usuário: mesmo reconstruindo o histórico a cada chamada, não há
   * superfície de prompt injection nova aqui.
   */
  private buildAnthropicHistory(messages: SimulationMessage[]): Anthropic.MessageParam[] {
    return messages.map((message) => {
      if (message.role === 'assistant') {
        const content = message.content as unknown as AssistantContent;
        return { role: 'assistant' as const, content: content.narrative };
      }
      const content = message.content as unknown as UserChoiceContent;
      return { role: 'user' as const, content: `O jogador escolheu: "${content.label}".` };
    });
  }
}
