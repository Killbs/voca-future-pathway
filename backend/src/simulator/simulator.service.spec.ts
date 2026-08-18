import { BadRequestException, NotFoundException } from '@nestjs/common';
import type Anthropic from '@anthropic-ai/sdk';
import { SimulatorService } from './simulator.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { MAX_TURNS, SONNET_MODEL, HAIKU_MODEL } from './prompts';

// SimulatorService recebe o client da Anthropic mockado/stubado no
// construtor (mesmo padrão de PrismaService/ProfilesService mockados nos
// outros *.service.spec.ts do projeto) — nenhum teste aqui bate na API de
// verdade. O smoke test manual com a API real está documentado no
// backend/README.md.
function toolUseResponse(name: string, input: unknown) {
  return { content: [{ type: 'tool_use', name, input }] };
}

describe('SimulatorService', () => {
  let anthropic: { messages: { create: jest.Mock } };
  let prisma: {
    simulationSession: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock };
    simulationMessage: { create: jest.Mock; findMany: jest.Mock };
  };
  let profiles: jest.Mocked<Pick<ProfilesService, 'ensureProfile'>>;
  let service: SimulatorService;

  const okScene = (overrides: Partial<{ narrative: string; choices: { id: string; label: string }[]; sceneStatus: 'ongoing' | 'final' }> = {}) => ({
    narrative: 'Você chega ao escritório e abre a lista de tarefas da sprint.',
    choices: [
      { id: 'a', label: 'Revisar o board da sprint' },
      { id: 'b', label: 'Ir direto pro daily' },
    ],
    sceneStatus: 'ongoing' as const,
    ...overrides,
  });

  function mockSonnetOnce(scene: ReturnType<typeof okScene>) {
    anthropic.messages.create.mockImplementationOnce(async (params: { model: string }) => {
      expect(params.model).toBe(SONNET_MODEL);
      return toolUseResponse('present_scene', scene);
    });
  }

  function mockHaikuOnce(safe: boolean, reason = 'ok') {
    anthropic.messages.create.mockImplementationOnce(async (params: { model: string }) => {
      expect(params.model).toBe(HAIKU_MODEL);
      return toolUseResponse('classify_content', { safe, reason });
    });
  }

  beforeEach(() => {
    anthropic = { messages: { create: jest.fn() } };
    prisma = {
      simulationSession: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
      simulationMessage: { create: jest.fn(), findMany: jest.fn() },
    };
    profiles = { ensureProfile: jest.fn() };

    service = new SimulatorService(
      anthropic as unknown as Anthropic,
      prisma as unknown as PrismaService,
      profiles as unknown as ProfilesService,
    );
  });

  describe('startSession', () => {
    it('reconcilia o profile, cria a sessão (dev_software, ongoing) e persiste a primeira cena aprovada pelo classificador', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      const scene = okScene();
      mockSonnetOnce(scene);
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1');

      expect(profiles.ensureProfile).toHaveBeenCalledWith('user-1', { name: 'Usuário' });
      expect(prisma.simulationSession.create).toHaveBeenCalledWith({
        data: { userId: 'user-1', professionKey: 'dev_software', status: 'ongoing' },
      });
      expect(prisma.simulationMessage.create).toHaveBeenCalledWith({
        data: { sessionId: 'session-1', role: 'assistant', content: scene, turnNumber: 1 },
      });
      expect(result).toEqual({ sessionId: 'session-1', status: 'ongoing', scene: { ...scene, turnNumber: 1 } });
    });

    it('cai para a cena de fallback (sem expor o conteúdo gerado) quando o classificador marca inseguro', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      mockSonnetOnce(okScene({ narrative: 'conteúdo problemático' }));
      mockHaikuOnce(false, 'fora do tema');
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1');

      expect(result.scene.narrative).not.toBe('conteúdo problemático');
      expect(result.scene.sceneStatus).toBe('ongoing');
      const [persistedCall] = prisma.simulationMessage.create.mock.calls;
      expect(persistedCall[0].data.content.narrative).not.toBe('conteúdo problemático');
    });

    it('também cai para fallback (fail-safe) se a chamada ao classificador falhar', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      mockSonnetOnce(okScene());
      anthropic.messages.create.mockImplementationOnce(async () => {
        throw new Error('Haiku indisponível');
      });
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1');

      // Fallback do turno 1 é "ongoing" (ver prompts.buildFallbackScene).
      expect(result.status).toBe('ongoing');
      expect(result.scene.choices.length).toBeGreaterThan(0);
    });
  });

  describe('submitChoice', () => {
    function lastAssistantRow(scene: ReturnType<typeof okScene>, turnNumber = 1) {
      return { id: 'msg-1', sessionId: 'session-1', role: 'assistant', content: scene, turnNumber, createdAt: new Date() };
    }

    it('rejeita sessão inexistente ou de outro usuário (404, não 403 — não confirma existência)', async () => {
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'outro-user', status: 'ongoing' });

      await expect(service.submitChoice('user-1', 'session-1', 'a')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('rejeita choiceId que não corresponde a nenhuma opção da última cena', async () => {
      const scene = okScene();
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'user-1', status: 'ongoing' });
      prisma.simulationMessage.findMany.mockResolvedValue([lastAssistantRow(scene)]);

      await expect(service.submitChoice('user-1', 'session-1', 'nao-existe')).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.simulationMessage.create).not.toHaveBeenCalled();
    });

    it('rejeita submeter escolha numa sessão já encerrada', async () => {
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'user-1', status: 'final' });

      await expect(service.submitChoice('user-1', 'session-1', 'a')).rejects.toBeInstanceOf(BadRequestException);
    });

    it('persiste a escolha do usuário e gera a próxima cena com turnNumber incrementado', async () => {
      const scene = okScene();
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'user-1', status: 'ongoing' });
      prisma.simulationMessage.findMany.mockResolvedValue([lastAssistantRow(scene, 1)]);
      prisma.simulationMessage.create.mockResolvedValueOnce({
        id: 'msg-2',
        sessionId: 'session-1',
        role: 'user',
        content: { choiceId: 'a', label: 'Revisar o board da sprint' },
        turnNumber: 1,
        createdAt: new Date(),
      });

      const nextScene = okScene({ narrative: 'Um bug crítico aparece no board.' });
      mockSonnetOnce(nextScene);
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValueOnce({});

      const result = await service.submitChoice('user-1', 'session-1', 'a');

      expect(prisma.simulationMessage.create).toHaveBeenNthCalledWith(1, {
        data: { sessionId: 'session-1', role: 'user', content: { choiceId: 'a', label: 'Revisar o board da sprint' }, turnNumber: 1 },
      });
      expect(result.scene.turnNumber).toBe(2);
      expect(result.scene.narrative).toBe('Um bug crítico aparece no board.');
      expect(prisma.simulationSession.update).not.toHaveBeenCalled();
    });

    it('força sceneStatus "final" no turno MAX_TURNS mesmo se o modelo devolver "ongoing", e encerra a sessão', async () => {
      const scene = okScene();
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'user-1', status: 'ongoing' });
      prisma.simulationMessage.findMany.mockResolvedValue([lastAssistantRow(scene, MAX_TURNS - 1)]);
      prisma.simulationMessage.create.mockResolvedValueOnce({
        id: 'msg-x',
        sessionId: 'session-1',
        role: 'user',
        content: { choiceId: 'a', label: 'Revisar o board da sprint' },
        turnNumber: MAX_TURNS - 1,
        createdAt: new Date(),
      });

      // Modelo "esquece" de marcar final no último turno permitido.
      mockSonnetOnce(okScene({ sceneStatus: 'ongoing' }));
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValueOnce({});
      prisma.simulationSession.update.mockResolvedValue({});

      const result = await service.submitChoice('user-1', 'session-1', 'a');

      expect(result.scene.sceneStatus).toBe('final');
      expect(result.scene.choices).toEqual([]);
      expect(prisma.simulationSession.update).toHaveBeenCalledWith({
        where: { id: 'session-1' },
        data: { status: 'final', endedAt: expect.any(Date) },
      });
    });
  });

  describe('getSession', () => {
    it('rejeita sessão de outro usuário', async () => {
      prisma.simulationSession.findUnique.mockResolvedValue({ id: 'session-1', userId: 'outro-user' });

      await expect(service.getSession('user-1', 'session-1')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('devolve a cena atual (última assistant) e o histórico completo de mensagens', async () => {
      const scene = okScene();
      const session = {
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'dev_software',
        startedAt: new Date('2026-08-18T09:00:00Z'),
        endedAt: null,
      };
      prisma.simulationSession.findUnique.mockResolvedValue(session);
      prisma.simulationMessage.findMany.mockResolvedValue([
        { id: 'm1', role: 'assistant', content: scene, turnNumber: 1, createdAt: new Date() },
      ]);

      const result = await service.getSession('user-1', 'session-1');

      expect(result.status).toBe('ongoing');
      expect(result.currentScene).toEqual({ ...scene, turnNumber: 1 });
      expect(result.messages).toHaveLength(1);
    });
  });
});
