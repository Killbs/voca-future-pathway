import {
  BadRequestException,
  ForbiddenException,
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
import { parseSceneToolInput } from './scene-validation';
import { PROFESSION_STORIES, ProfessionStory } from './story-beats';
import {
  buildFallbackScene,
  buildSonnetSystemPrompt,
  CLASSIFY_SAFETY_TOOL,
  HAIKU_MODEL,
  HAIKU_SAFETY_SYSTEM_PROMPT,
  MAX_TURNS,
  PRESENT_SCENE_TOOL,
  SONNET_MODEL,
} from './prompts';
import { DEFAULT_SIMULATOR_MAX_SESSIONS_PER_DAY } from '../common/rate-limit.constants';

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
 * Orquestra o Simulador de Carreira (IA) — 5 profissões cobertas neste
 * corte, cada uma identificada por um `professionKey` validado contra a
 * allowlist fechada de `PROFESSION_STORIES` (`StartSessionDto`, ver
 * `dto/start-session.dto.ts`) antes de chegar aqui: nunca um nome de
 * profissão livre vindo do client, evitando prompt injection via nome de
 * profissão. O conteúdo real do arco (título, beats, situação/tensão de
 * cada turno) vem sempre de `PROFESSION_STORIES[professionKey]` no
 * servidor.
 *
 * Fluxo por cena: Sonnet 5 gera via tool use forçado (`present_scene`) → o
 * input da tool é validado em runtime (`parseSceneToolInput` — schema
 * errado ou resposta truncada por `max_tokens` viram `null`, tratado como
 * falha de geração) → Haiku 4.5 classifica a narrativa E todos os labels
 * das opções juntos (seguro/inseguro para adolescente — labels são texto
 * gerado pelo modelo e renderizado como botão pro usuário, não menos
 * sensível que o narrative) → só então persiste e devolve ao caller. Se o
 * classificador marcar inseguro, se a validação de schema falhar, ou se a
 * resposta vier truncada, NUNCA devolve o conteúdo gerado — cai para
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

  /**
   * POST /simulator/sessions — `professionKey` já validado contra a
   * allowlist fechada por `StartSessionDto` (`@IsIn`) antes de chegar
   * aqui, mas resolvemos a `ProfessionStory` de novo aqui em vez de
   * confiar cegamente que o valor bate com uma entrada de
   * `PROFESSION_STORIES` — mesmo raciocínio defensivo de
   * `parseSceneToolInput` (nunca fazer cast cego). Sempre turno 1.
   */
  async startSession(userId: string, professionKey: string): Promise<SessionSceneResponse> {
    const story = this.resolveStory(professionKey);

    // Teto de sessões NOVAS por usuário/dia — regra de negócio persistida,
    // não throttler (o rate limit de req/min já é aplicado antes disso, no
    // guard da rota — ver SimulatorController/SimulatorUserThrottlerGuard).
    // Guard-clause simples, mesmo padrão de resolveStory/getOwnedSession
    // nesta classe: não é reaproveitável fora desta ação de negócio, então
    // não vira um Guard do Nest. `GET /simulator/sessions/:id` continua
    // liberado mesmo depois do teto — só criar sessão NOVA é bloqueado.
    await this.assertUnderDailySessionCap(userId);

    // Reconciliação preguiçosa, mesmo padrão de MeService/AuthContext: a FK
    // simulation_sessions -> profiles não pode falhar se por algum motivo o
    // profile ainda não existir.
    await this.profiles.ensureProfile(userId, { name: 'Usuário' });

    const session = await this.prisma.simulationSession.create({
      data: { userId, professionKey: story.professionKey, status: 'ongoing' },
    });

    this.logger.log(
      JSON.stringify({
        event: 'simulation_session_started',
        sessionId: session.id,
        userId,
        professionKey: story.professionKey,
      }),
    );

    const openingHistory: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: `Comece a simulação de um dia de trabalho como ${story.professionName} (turno 1 de 5).`,
      },
    ];

    const scene = await this.generateAndPersistScene(session.id, 1, openingHistory, story);

    return { sessionId: session.id, status: scene.sceneStatus, scene };
  }

  /**
   * POST /simulator/sessions/:id/messages — { choiceId } validado contra a
   * última cena. `professionKey` não vem no body (a sessão já existe no
   * banco com o valor persistido em `startSession`) — relida aqui pra
   * continuar gerando cenas da profissão certa.
   */
  async submitChoice(userId: string, sessionId: string, choiceId: string): Promise<SessionSceneResponse> {
    const session = await this.getOwnedSession(userId, sessionId);
    const story = this.resolveStory(session.professionKey);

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

    const scene = await this.generateAndPersistScene(sessionId, nextTurnNumber, history, story);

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

  /**
   * `SIMULATOR_MAX_SESSIONS_PER_DAY` (default 10 se a env var não estiver
   * setada/for inválida — ver `.env.example`) sessões NOVAS por usuário,
   * por dia UTC. Conta a partir da meia-noite UTC do dia corrente
   * (`SimulationSession.startedAt`, que já tem índice `(user_id,
   * started_at)` — ver prisma/schema.prisma) até agora; não é uma janela
   * deslizante de 24h, é o dia calendário UTC, reiniciando à meia-noite UTC.
   * `GET /simulator/sessions/:id` nunca passa por aqui — sessão já existente
   * continua acessível mesmo depois do teto batido, só criar sessão nova é
   * que é bloqueado.
   */
  private async assertUnderDailySessionCap(userId: string): Promise<void> {
    const maxPerDay = this.getMaxSessionsPerDay();
    const startOfTodayUtc = this.startOfUtcDay(new Date());

    const sessionsToday = await this.prisma.simulationSession.count({
      where: { userId, startedAt: { gte: startOfTodayUtc } },
    });

    if (sessionsToday >= maxPerDay) {
      this.logger.warn(
        JSON.stringify({ event: 'simulation_daily_session_cap_reached', userId, maxPerDay, sessionsToday }),
      );
      throw new ForbiddenException(
        `Você atingiu o limite diário de sessões do simulador (${maxPerDay} por dia). ` +
          'Volte amanhã ou continue uma sessão já em andamento (GET /simulator/sessions/:id).',
      );
    }
  }

  /**
   * Lido diretamente de `process.env` (mesmo padrão de
   * `AuthService`/`FRONTEND_BASE_URL`, não injeção de `ConfigService`) —
   * qualquer valor ausente/não numérico/≤0 cai no default documentado em
   * `.env.example`, em vez de desabilitar o teto silenciosamente (`NaN`/`0`
   * feito limite literal travaria ou liberaria tudo, dependendo do sinal).
   */
  private getMaxSessionsPerDay(): number {
    const raw = process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_SIMULATOR_MAX_SESSIONS_PER_DAY;
  }

  private startOfUtcDay(now: Date): Date {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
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
   * Nunca faz cast cego de `professionKey` pra `ProfessionStory` — mesmo
   * raciocínio defensivo de `parseSceneToolInput`. Em `startSession` isso
   * não deveria falhar nunca (o DTO já validou contra a mesma allowlist),
   * mas em `submitChoice`/`getSession` o valor vem de uma coluna já
   * persistida (`SimulationSession.professionKey`) — não deveria estar
   * fora de `PROFESSION_STORIES`, mas não confiamos cegamente nisso.
   */
  private resolveStory(professionKey: string): ProfessionStory {
    const story = PROFESSION_STORIES[professionKey];
    if (!story) {
      this.logger.error(JSON.stringify({ event: 'simulation_unknown_profession_key', professionKey }));
      throw new InternalServerErrorException('Profissão da sessão não é mais reconhecida pelo sistema.');
    }
    return story;
  }

  /**
   * Gera a cena do turno via Sonnet 5 (com validação de schema/truncamento
   * — ver `generateScene`), roda o classificador de segurança (Haiku)
   * sobre narrativa + labels das opções, aplica o limite de turnos, e SÓ
   * ENTÃO persiste — nunca persiste/devolve o texto do modelo sem passar
   * pelas etapas antes. Qualquer falha nesse caminho (schema inválido,
   * resposta truncada, ou classificador marcando inseguro) cai no MESMO
   * fallback seguro — não há um caminho de erro "cru" que vaze conteúdo
   * não vetado nem que deixe a sessão sem uma cena válida.
   */
  private async generateAndPersistScene(
    sessionId: string,
    turnNumber: number,
    history: Anthropic.MessageParam[],
    story: ProfessionStory,
  ): Promise<SceneWithTurn> {
    const generated = await this.generateScene(turnNumber, history, story);

    let scene: Scene;
    if (!generated) {
      // `generateScene` já logou o motivo (schema inválido/truncado) —
      // `buildFallbackScene` já aplica o limite de turnos internamente.
      scene = buildFallbackScene(turnNumber, story.professionName);
    } else {
      scene = generated;

      // Limite de 5 turnos por sessão: o backend encerra independente do
      // que o modelo disser, mesmo que ele não tenha marcado "final" sozinho.
      if (turnNumber >= MAX_TURNS && scene.sceneStatus !== 'final') {
        scene = { ...scene, sceneStatus: 'final', choices: [] };
      }
      if (scene.sceneStatus === 'final') {
        scene = { ...scene, choices: [] };
      }

      // Classifica narrativa + TODOS os labels das opções juntos — labels
      // são texto gerado pelo modelo, renderizado como botão pro usuário
      // (SimulationSessionPage.tsx) e realimentado no histórico da conversa
      // (buildAnthropicHistory). Classificar só o narrative deixaria metade
      // do conteúdo visível ao usuário sem nenhum crivo de segurança.
      const classification = await this.classifySafety(this.buildClassifierInput(scene));
      if (!classification.safe) {
        this.logger.warn(
          JSON.stringify({
            event: 'simulation_scene_flagged_unsafe',
            sessionId,
            turnNumber,
            reason: classification.reason,
          }),
        );
        scene = buildFallbackScene(turnNumber, story.professionName);
      }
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

  /**
   * Chama o Sonnet 5 e devolve a cena JÁ VALIDADA em runtime, ou `null` se
   * a geração "falhou" de um jeito que não é erro de rede/API (schema
   * inválido devolvido pela tool, ou resposta truncada por `max_tokens`).
   * `null` é tratado por `generateAndPersistScene` como sinal pra cair no
   * fallback seguro — nunca propaga um cast cego de `unknown` pra `Scene`
   * pro resto do sistema.
   *
   * Erro de chamada à API (rede, rate limit, etc.) continua sendo um caso
   * à parte: propaga como `ServiceUnavailableException` (503), porque aí
   * não há "cena" nenhuma pra cair em fallback — o front já trata isso
   * como estado de erro com botão de tentar de novo.
   */
  private async generateScene(
    turnNumber: number,
    history: Anthropic.MessageParam[],
    story: ProfessionStory,
  ): Promise<Scene | null> {
    let response: Anthropic.Message;
    try {
      response = await this.anthropic.messages.create({
        model: SONNET_MODEL,
        // 1024 se mostrou apertado pra narrativa em português + 3-4 opções
        // numa sessão adversarial real (resposta truncada, sceneStatus
        // ausente) — 2048 dá margem sem custo relevante.
        max_tokens: 2048,
        system: buildSonnetSystemPrompt(turnNumber, story),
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

    if (response.stop_reason === 'max_tokens') {
      this.logger.warn(JSON.stringify({ event: 'simulation_sonnet_response_truncated', turnNumber }));
      return null;
    }

    const toolUse = response.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use' && block.name === 'present_scene',
    );
    if (!toolUse) {
      this.logger.warn(JSON.stringify({ event: 'simulation_sonnet_missing_tool_use', turnNumber }));
      return null;
    }

    const scene = parseSceneToolInput(toolUse.input);
    if (!scene) {
      this.logger.warn(
        JSON.stringify({ event: 'simulation_sonnet_malformed_scene', turnNumber, rawInput: toolUse.input }),
      );
      return null;
    }

    return scene;
  }

  /** Concatena narrativa + labels das opções — ver comentário em `generateAndPersistScene`. */
  private buildClassifierInput(scene: Scene): string {
    if (scene.choices.length === 0) return scene.narrative;

    const labels = scene.choices.map((choice) => `- ${choice.label}`).join('\n');
    return `${scene.narrative}\n\nOpções apresentadas ao usuário:\n${labels}`;
  }

  private async classifySafety(content: string): Promise<SafetyClassification> {
    try {
      const response = await this.anthropic.messages.create({
        model: HAIKU_MODEL,
        max_tokens: 256,
        system: HAIKU_SAFETY_SYSTEM_PROMPT,
        messages: [{ role: 'user', content }],
        tools: [CLASSIFY_SAFETY_TOOL],
        tool_choice: { type: 'tool', name: 'classify_content' },
      });

      const toolUse = response.content.find(
        (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use' && block.name === 'classify_content',
      );
      if (!toolUse) throw new Error('Classificador não retornou a tool classify_content.');

      const input = toolUse.input as { safe: boolean; reason: string };
      return { safe: input.safe === true, reason: input.reason };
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
