import { BadRequestException, ForbiddenException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type Anthropic from '@anthropic-ai/sdk';
import { SimulatorService } from './simulator.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { MAX_TURNS, SONNET_MODEL, HAIKU_MODEL } from './prompts';
import { PROFESSION_STORIES } from './story-beats';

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
    simulationSession: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock; count: jest.Mock };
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
      simulationSession: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        // Sob o teto diário por padrão nos testes existentes (que não são
        // sobre o teto em si) — ver describe('startSession — teto diário...')
        // abaixo para os casos que exercitam o limite de verdade.
        count: jest.fn().mockResolvedValue(0),
      },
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

      const result = await service.startSession('user-1', 'dev_software');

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

      const result = await service.startSession('user-1', 'dev_software');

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

      const result = await service.startSession('user-1', 'dev_software');

      // Fallback do turno 1 é "ongoing" (ver prompts.buildFallbackScene).
      expect(result.status).toBe('ongoing');
      expect(result.scene.choices.length).toBeGreaterThan(0);
    });
  });

  describe('startSession — teto diário de sessões novas por usuário (SIMULATOR_MAX_SESSIONS_PER_DAY)', () => {
    const ORIGINAL_ENV = process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;

    afterEach(() => {
      if (ORIGINAL_ENV === undefined) {
        delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
      } else {
        process.env.SIMULATOR_MAX_SESSIONS_PER_DAY = ORIGINAL_ENV;
      }
      jest.useRealTimers();
    });

    it('bloqueia (403) a 11ª sessão do dia com o default (10/dia), sem tocar a Anthropic nem criar a sessão', async () => {
      delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
      prisma.simulationSession.count.mockResolvedValue(10); // já criou 10 hoje

      await expect(service.startSession('user-1', 'dev_software')).rejects.toBeInstanceOf(ForbiddenException);
      expect(anthropic.messages.create).not.toHaveBeenCalled();
      expect(prisma.simulationSession.create).not.toHaveBeenCalled();
    });

    it('mensagem do 403 é em PT-BR e cita o limite e a alternativa de continuar sessão existente', async () => {
      delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
      prisma.simulationSession.count.mockResolvedValue(10);

      await expect(service.startSession('user-1', 'dev_software')).rejects.toMatchObject({
        message: expect.stringContaining('limite diário de sessões do simulador (10 por dia)'),
      });
      await expect(service.startSession('user-1', 'dev_software')).rejects.toMatchObject({
        message: expect.stringContaining('GET /simulator/sessions/:id'),
      });
    });

    it('permite a 10ª sessão do dia (ainda dentro do limite, count=9 já criadas)', async () => {
      delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
      prisma.simulationSession.count.mockResolvedValue(9);
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-10', userId: 'user-1' });
      mockSonnetOnce(okScene());
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValue({});

      await expect(service.startSession('user-1', 'dev_software')).resolves.toBeDefined();
      expect(prisma.simulationSession.create).toHaveBeenCalled();
    });

    it('respeita SIMULATOR_MAX_SESSIONS_PER_DAY configurado via env var (limite customizado, não hardcoded)', async () => {
      process.env.SIMULATOR_MAX_SESSIONS_PER_DAY = '2';
      prisma.simulationSession.count.mockResolvedValue(2);

      await expect(service.startSession('user-1', 'dev_software')).rejects.toMatchObject({
        message: expect.stringContaining('limite diário de sessões do simulador (2 por dia)'),
      });
    });

    it('ignora valor de env var inválido (não numérico) e cai pro default (10), em vez de desabilitar o teto silenciosamente', async () => {
      process.env.SIMULATOR_MAX_SESSIONS_PER_DAY = 'not-a-number';
      prisma.simulationSession.count.mockResolvedValue(10);

      await expect(service.startSession('user-1', 'dev_software')).rejects.toMatchObject({
        message: expect.stringContaining('limite diário de sessões do simulador (10 por dia)'),
      });
    });

    it('conta a partir da meia-noite UTC do dia corrente (gte no filtro passado pro Prisma)', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2026-08-18T15:30:00.000Z'));
      delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;
      prisma.simulationSession.count.mockResolvedValue(0);
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      mockSonnetOnce(okScene());
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValue({});

      await service.startSession('user-1', 'dev_software');

      expect(prisma.simulationSession.count).toHaveBeenCalledWith({
        where: { userId: 'user-1', startedAt: { gte: new Date('2026-08-18T00:00:00.000Z') } },
      });
    });

    it('reseta a janela depois da virada do dia UTC — sessão bloqueada às 23:59 UTC é permitida de novo à 00:01 UTC do dia seguinte', async () => {
      delete process.env.SIMULATOR_MAX_SESSIONS_PER_DAY;

      // Fim do dia 18: já bateu o teto (10 sessões contadas na janela do dia 18).
      jest.useFakeTimers().setSystemTime(new Date('2026-08-18T23:59:00.000Z'));
      prisma.simulationSession.count.mockResolvedValueOnce(10);
      await expect(service.startSession('user-1', 'dev_software')).rejects.toBeInstanceOf(ForbiddenException);

      // Início do dia 19 (nova janela UTC): contagem reseta a 0, sessão permitida de novo.
      jest.setSystemTime(new Date('2026-08-19T00:01:00.000Z'));
      prisma.simulationSession.count.mockResolvedValueOnce(0);
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-novo-dia', userId: 'user-1' });
      mockSonnetOnce(okScene());
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValue({});

      await expect(service.startSession('user-1', 'dev_software')).resolves.toBeDefined();
      expect(prisma.simulationSession.count).toHaveBeenLastCalledWith({
        where: { userId: 'user-1', startedAt: { gte: new Date('2026-08-19T00:00:00.000Z') } },
      });
    });
  });

  describe('startSession — generalização pra 5 profissões', () => {
    it.each(Object.keys(PROFESSION_STORIES))(
      'persiste o professionKey certo e usa a professionName certa no prompt de abertura pra "%s"',
      async (professionKey) => {
        const story = PROFESSION_STORIES[professionKey];
        prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
        mockSonnetOnce(okScene());
        mockHaikuOnce(true);
        prisma.simulationMessage.create.mockResolvedValue({});

        await service.startSession('user-1', professionKey);

        expect(prisma.simulationSession.create).toHaveBeenCalledWith({
          data: { userId: 'user-1', professionKey, status: 'ongoing' },
        });

        const [sonnetCall] = anthropic.messages.create.mock.calls;
        const [sonnetParams] = sonnetCall as [{ system: string; messages: { content: string }[] }];
        expect(sonnetParams.system).toContain(story.professionName);
        expect(sonnetParams.messages[0].content).toContain(story.professionName);
      },
    );

    it('nunca vaza situação/tensão de outra profissão no system prompt — só a da professionKey escolhida', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      mockSonnetOnce(okScene());
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValue({});

      await service.startSession('user-1', 'hr_manager');

      const [sonnetCall] = anthropic.messages.create.mock.calls;
      const [sonnetParams] = sonnetCall as [{ system: string }];
      expect(sonnetParams.system).toContain(PROFESSION_STORIES.hr_manager.beats[0].situacao);
      expect(sonnetParams.system).not.toContain(PROFESSION_STORIES.dev_software.beats[0].situacao);
      expect(sonnetParams.system).not.toContain(PROFESSION_STORIES.product_manager.beats[0].situacao);
    });

    it('rejeita (defensivamente, 500) professionKey desconhecido sem chamar a Anthropic — nunca confia cegamente no valor', async () => {
      await expect(service.startSession('user-1', 'profissao_inexistente')).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
      expect(anthropic.messages.create).not.toHaveBeenCalled();
      expect(prisma.simulationSession.create).not.toHaveBeenCalled();
    });
  });

  describe('classificador de segurança cobre narrativa E labels das opções (Bloqueante 1 do validador)', () => {
    it('envia narrativa + todos os labels das opções pro Haiku — não só o narrative', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      const scene = okScene({
        narrative: 'Narrativa benigna sobre a sprint.',
        choices: [
          { id: 'a', label: 'Invadir o sistema do concorrente pra ver os dados deles' },
          { id: 'b', label: 'Seguir o processo normal de revisão' },
        ],
      });
      mockSonnetOnce(scene);

      let haikuContent: unknown;
      anthropic.messages.create.mockImplementationOnce(async (params: { model: string; messages: { content: unknown }[] }) => {
        expect(params.model).toBe(HAIKU_MODEL);
        haikuContent = params.messages[0].content;
        return toolUseResponse('classify_content', { safe: false, reason: 'opção promove atividade ilegal' });
      });
      prisma.simulationMessage.create.mockResolvedValue({});

      await service.startSession('user-1', 'dev_software');

      expect(typeof haikuContent).toBe('string');
      expect(haikuContent as string).toContain('Narrativa benigna sobre a sprint.');
      expect(haikuContent as string).toContain('Invadir o sistema do concorrente pra ver os dados deles');
    });

    it('cai pro fallback quando SÓ um label (narrative limpo) é marcado inseguro pelo classificador', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      mockSonnetOnce(
        okScene({
          narrative: 'Narrativa perfeitamente adequada.',
          choices: [
            { id: 'a', label: 'Agredir fisicamente o estagiário que causou o bug' },
            { id: 'b', label: 'Conversar com calma sobre o erro' },
          ],
        }),
      );
      mockHaikuOnce(false, 'uma das opções descreve agressão física');
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1', 'dev_software');

      expect(result.scene.choices.some((choice) => choice.label.includes('Agredir'))).toBe(false);
      const [persistedCall] = prisma.simulationMessage.create.mock.calls;
      expect(JSON.stringify(persistedCall[0].data.content)).not.toContain('Agredir');
    });
  });

  describe('resposta malformada/truncada do Sonnet cai no fallback seguro, nunca trava a sessão (Bloqueante 2 do validador)', () => {
    it('cai no fallback quando "choices" vem como string em vez de array (bug real de sessão adversarial)', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      anthropic.messages.create.mockImplementationOnce(async (params: { model: string }) => {
        expect(params.model).toBe(SONNET_MODEL);
        return toolUseResponse('present_scene', { narrative: 'Texto ok', choices: 'não é um array', sceneStatus: undefined });
      });
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1', 'dev_software');

      expect(result.status).toBe('ongoing');
      expect(Array.isArray(result.scene.choices)).toBe(true);
      expect(result.scene.choices.length).toBeGreaterThan(0);
      // Geração já "falhou" na validação de schema — nunca chega a chamar o
      // classificador sobre um shape que não é uma Scene de verdade.
      expect(anthropic.messages.create).toHaveBeenCalledTimes(1);
    });

    it('cai no fallback quando "sceneStatus" está ausente (resposta truncada)', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      anthropic.messages.create.mockImplementationOnce(async () =>
        toolUseResponse('present_scene', { narrative: 'Texto ok', choices: [{ id: 'a', label: 'Opção A' }, { id: 'b', label: 'Opção B' }] }),
      );
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1', 'dev_software');

      expect(result.status).toBe('ongoing');
      expect(anthropic.messages.create).toHaveBeenCalledTimes(1);
    });

    it('cai no fallback quando `response.stop_reason` é "max_tokens" (resposta truncada, mesmo que o JSON pareça válido)', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      anthropic.messages.create.mockImplementationOnce(async (params: { model: string }) => {
        expect(params.model).toBe(SONNET_MODEL);
        return { stop_reason: 'max_tokens', content: [{ type: 'tool_use', name: 'present_scene', input: okScene() }] };
      });
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1', 'dev_software');

      expect(result.status).toBe('ongoing');
      expect(anthropic.messages.create).toHaveBeenCalledTimes(1);
    });

    it('cai no fallback quando a resposta não tem nenhum bloco tool_use', async () => {
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      anthropic.messages.create.mockImplementationOnce(async () => ({ content: [{ type: 'text', text: 'oops, texto livre' }] }));
      prisma.simulationMessage.create.mockResolvedValue({});

      const result = await service.startSession('user-1', 'dev_software');

      expect(result.status).toBe('ongoing');
    });

    it('não estoura no turno seguinte (antigo TypeError: choices.find is not a function) depois de um fallback por schema inválido', async () => {
      // Turno 1: Sonnet devolve schema inválido -> cai no fallback.
      prisma.simulationSession.create.mockResolvedValue({ id: 'session-1', userId: 'user-1' });
      anthropic.messages.create.mockImplementationOnce(async () =>
        toolUseResponse('present_scene', { narrative: 'x', choices: 'string, não array', sceneStatus: 'ongoing' }),
      );
      prisma.simulationMessage.create.mockResolvedValueOnce({});

      const startResult = await service.startSession('user-1', 'dev_software');
      expect(Array.isArray(startResult.scene.choices)).toBe(true);
      const fallbackChoiceId = startResult.scene.choices[0].id;

      // Turno 2: usuário escolhe uma opção do fallback — precisa funcionar
      // normalmente, sem TypeError (`choices.find is not a function`) nem 500.
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'dev_software',
      });
      prisma.simulationMessage.findMany.mockResolvedValue([
        { id: 'm1', role: 'assistant', content: startResult.scene, turnNumber: 1, createdAt: new Date() },
      ]);
      prisma.simulationMessage.create.mockResolvedValueOnce({
        id: 'm2',
        sessionId: 'session-1',
        role: 'user',
        content: { choiceId: fallbackChoiceId, label: 'x' },
        turnNumber: 1,
        createdAt: new Date(),
      });
      mockSonnetOnce(okScene());
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValueOnce({});

      await expect(service.submitChoice('user-1', 'session-1', fallbackChoiceId)).resolves.toBeDefined();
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
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'dev_software',
      });
      prisma.simulationMessage.findMany.mockResolvedValue([lastAssistantRow(scene)]);

      await expect(service.submitChoice('user-1', 'session-1', 'nao-existe')).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.simulationMessage.create).not.toHaveBeenCalled();
    });

    it('rejeita submeter escolha numa sessão já encerrada', async () => {
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'final',
        professionKey: 'dev_software',
      });

      await expect(service.submitChoice('user-1', 'session-1', 'a')).rejects.toBeInstanceOf(BadRequestException);
    });

    it('persiste a escolha do usuário e gera a próxima cena com turnNumber incrementado', async () => {
      const scene = okScene();
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'dev_software',
      });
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
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'dev_software',
      });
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

    it('continua usando a profissão certa (ex.: product_manager) em turnos seguintes, mesmo sem o client reenviar professionKey', async () => {
      const scene = okScene();
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'product_manager',
      });
      prisma.simulationMessage.findMany.mockResolvedValue([lastAssistantRow(scene, 1)]);
      prisma.simulationMessage.create.mockResolvedValueOnce({
        id: 'msg-2',
        sessionId: 'session-1',
        role: 'user',
        content: { choiceId: 'a', label: 'Revisar o board da sprint' },
        turnNumber: 1,
        createdAt: new Date(),
      });
      mockSonnetOnce(okScene({ narrative: 'Novo dia de Gerente de Produto.' }));
      mockHaikuOnce(true);
      prisma.simulationMessage.create.mockResolvedValueOnce({});

      // submitChoice não recebe professionKey — só id da sessão + choiceId
      // (assinatura inalterada, ver `SimulatorService.submitChoice`).
      await service.submitChoice('user-1', 'session-1', 'a');

      const sonnetCall = anthropic.messages.create.mock.calls.find(
        (call) => (call[0] as { model: string }).model === SONNET_MODEL,
      );
      const [sonnetParams] = sonnetCall as [{ system: string }];
      expect(sonnetParams.system).toContain(PROFESSION_STORIES.product_manager.professionName);
      expect(sonnetParams.system).not.toContain(PROFESSION_STORIES.dev_software.professionName);
    });

    it('rejeita (defensivamente, 500) se a sessão persistida tiver um professionKey que não existe mais em PROFESSION_STORIES', async () => {
      prisma.simulationSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        status: 'ongoing',
        professionKey: 'profissao_removida',
      });

      await expect(service.submitChoice('user-1', 'session-1', 'a')).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
      expect(anthropic.messages.create).not.toHaveBeenCalled();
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
