import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import {
  clientAs,
  createTestUser,
  deleteTestUser,
  seedUserData,
  testPrisma,
  TestUser,
} from './support/rls-test-clients';

/**
 * Testes de integração REAIS (não mockados) das policies de RLS descritas
 * em `prisma/migrations/00000000000000_init/migration.sql`. Rodam contra o
 * Postgres/Supabase local de verdade — ver backend/README.md, seção
 * "Testes de integração (RLS)", para como subir o ambiente e rodar
 * `npm run test:integration`.
 *
 * Deliberadamente à parte da suíte unitária (`npm test`, `src/**\/*.spec.ts`)
 * porque o client Prisma do backend usa a service role key (ignora RLS por
 * design — ver `PrismaService`/`SupabaseAdminService`), então não dá para
 * provar RLS através dele. Aqui usamos:
 *   - PostgREST (`SUPABASE_URL/rest/v1/...`) autenticado com o JWT de um
 *     usuário real, exatamente como o front (Supabase JS SDK) ou qualquer
 *     client real bateria nessas tabelas — é o role `authenticated`/`anon`
 *     do Postgres que de fato respeita RLS;
 *   - Prisma (role `postgres`, mesma forma que o backend cria dados hoje)
 *     só para *seed* de fixtures, nunca para as asserções de RLS em si.
 */
describe('RLS — profiles, sensitive_data, consents (integração real)', () => {
  let prisma: PrismaClient;
  let userA: TestUser;
  let userB: TestUser;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    prisma = testPrisma();

    [userA, userB] = await Promise.all([createTestUser('a'), createTestUser('b')]);
    createdUserIds.push(userA.id, userB.id);

    await Promise.all([
      seedUserData(prisma, userA.id, { name: 'Usuário A', gender: 'feminino' }),
      seedUserData(prisma, userB.id, { name: 'Usuário B', gender: 'masculino' }),
    ]);
  });

  afterAll(async () => {
    // Tolerante a falha individual: mesmo se um usuário já tiver sido
    // apagado por um teste, os outros ainda devem ser limpos — o Postgres
    // local é compartilhado com outros agentes/worktrees.
    await Promise.allSettled(createdUserIds.map((id) => deleteTestUser(id)));
    await prisma.$disconnect();
  });

  describe('cenário 1 — usuário lê a própria linha', () => {
    it('lê o próprio profile', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client.from('profiles').select('id,name').eq('id', userA.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([{ id: userA.id, name: 'Usuário A' }]);
    });

    it('lê o próprio sensitive_data', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('sensitive_data')
        .select('user_id,gender')
        .eq('user_id', userA.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([{ user_id: userA.id, gender: 'feminino' }]);
    });

    it('lê o próprio consents', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('consents')
        .select('user_id,consent_type')
        .eq('user_id', userA.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([{ user_id: userA.id, consent_type: 'terms_of_use' }]);
    });

    it('um SELECT sem filtro também só devolve a própria linha (RLS, não convenção de query)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error } = await client.from('profiles').select('id');

      expect(error).toBeNull();
      expect(data).toEqual([{ id: userA.id }]);
    });
  });

  describe('cenário 2 — usuário NÃO lê a linha do outro (vazio, não erro)', () => {
    it('profiles: query filtrada pelo id de B devolve array vazio para A', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client.from('profiles').select('id').eq('id', userB.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);
    });

    it('sensitive_data: query filtrada pelo user_id de B devolve array vazio para A', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('sensitive_data')
        .select('user_id')
        .eq('user_id', userB.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);
    });

    it('consents: query filtrada pelo user_id de B devolve array vazio para A', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client.from('consents').select('user_id').eq('user_id', userB.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);
    });
  });

  describe('cenário 3 — cliente comum não faz INSERT/DELETE em profiles nem INSERT em consents', () => {
    it('INSERT em profiles é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('profiles')
        .insert({ id: randomUUID(), name: 'Perfil forjado' });

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('DELETE em profiles (até na própria linha) é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client.from('profiles').delete().eq('id', userA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      // Confere que a linha de A realmente continua existindo (o DELETE
      // não silenciosamente "funcionou parcialmente").
      const stillExists = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(stillExists).not.toBeNull();
    });

    it('INSERT em consents é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('consents')
        .insert({ user_id: userA.id, consent_type: 'newsletter', version: 'v1' });

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('UPDATE em profiles filtrado pela linha de outro usuário não afeta nenhuma linha (RLS filtra, não é erro de permissão — A tem grant de UPDATE)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ name: 'Nome hackeado' })
        .eq('id', userB.id)
        .select();

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);

      const untouched = await prisma.profile.findUnique({ where: { id: userB.id } });
      expect(untouched?.name).toBe('Usuário B');
    });
  });

  describe('cenário 3b — GRANT UPDATE em profiles é por coluna, não pela tabela inteira (regressão)', () => {
    // Achado real de um validador independente na primeira versão desta
    // suíte/migration: `GRANT SELECT, UPDATE ON "profiles" TO authenticated`
    // dava UPDATE na tabela inteira, incluindo `plan`/`status` — colunas que
    // só podem mudar via endpoint dedicado do backend, com auditoria
    // própria. Exploit confirmado: `PATCH /rest/v1/profiles?id=eq.<próprio-id>`
    // com `{"plan":"Premium Vitalicio","status":"admin"}`, usando só a anon
    // key e o próprio JWT, persistia com 200 — escalonamento de privilégio
    // via bypass do backend. Corrigido com GRANT por coluna (só `name`,
    // `avatar_url`, `preferences`) em migration.sql. Estes testes garantem
    // que a correção não regride.
    it('UPDATE de plan na própria linha é negado (era o exploit de escalonamento)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ plan: 'Premium Vitalicio' })
        .eq('id', userA.id)
        .select();

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
      expect(error?.code).toBe('42501');
      expect(status).toBeGreaterThanOrEqual(400);

      const untouched = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(untouched?.plan).toBe('Gratuito');
    });

    it('UPDATE de status na própria linha é negado (mesmo exploit, campo status="admin")', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ status: 'admin' })
        .eq('id', userA.id)
        .select();

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
      expect(error?.code).toBe('42501');
      expect(status).toBeGreaterThanOrEqual(400);

      const untouched = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(untouched?.status).toBeNull();
    });

    it('UPDATE de preferences na própria linha continua permitido (coluna está no GRANT, ao contrário de plan/status)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ preferences: { theme: 'dark' } })
        .eq('id', userA.id)
        .select();

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data?.[0]?.preferences).toEqual({ theme: 'dark' });

      const persisted = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(persisted?.preferences).toEqual({ theme: 'dark' });
    });

    it('UPDATE tentando trocar o próprio id pelo id de outro usuário é negado', async () => {
      // Hoje bloqueado já na camada de GRANT (`id` não está entre as
      // colunas liberadas para UPDATE de `authenticated`). Mesmo que
      // `id` algum dia entre nesse GRANT por engano, a policy
      // `profiles_update_own` (`FOR UPDATE USING (auth.uid() = id)`, sem
      // WITH CHECK explícito) reusa a mesma expressão como WITH CHECK —
      // depois de trocar o id, `auth.uid() = id` deixaria de bater, e o
      // Postgres rejeitaria a linha resultante como violação de RLS. Este
      // teste garante o resultado (troca negada) independente de qual das
      // duas camadas está segurando hoje.
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ id: userB.id })
        .eq('id', userA.id)
        .select();

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      const aRow = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(aRow).not.toBeNull();
      const bRow = await prisma.profile.findUnique({ where: { id: userB.id } });
      expect(bRow?.name).toBe('Usuário B');
    });
  });

  describe('cenário 4 — cliente comum não faz UPDATE em sensitive_data', () => {
    it('UPDATE na própria linha de sensitive_data é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('sensitive_data')
        .update({ gender: 'alterado' })
        .eq('user_id', userA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      const untouched = await prisma.sensitiveData.findUnique({ where: { userId: userA.id } });
      expect(untouched?.gender).toBe('feminino');
    });
  });

  describe('cenário 5 — client anônimo (sem sessão de usuário) não lê nada', () => {
    it('profiles', async () => {
      const client = clientAs();
      const { data, error } = await client.from('profiles').select('id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });

    it('sensitive_data', async () => {
      const client = clientAs();
      const { data, error } = await client.from('sensitive_data').select('user_id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });

    it('consents', async () => {
      const client = clientAs();
      const { data, error } = await client.from('consents').select('user_id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });
  });

  describe('caminho feliz de escrita — UPDATE em profiles pela própria policy', () => {
    it('A consegue atualizar o próprio profile (profiles_update_own + GRANT UPDATE)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('profiles')
        .update({ name: 'Usuário A editado' })
        .eq('id', userA.id)
        .select();

      expect(error).toBeNull();
      expect(status).toBe(200);
      // `preferences` não é verificado aqui de propósito — já é coberto
      // isoladamente no cenário 3b, e pode ter sido mutado por aquele teste
      // dependendo da ordem de execução dentro deste arquivo.
      expect(data).toEqual([
        expect.objectContaining({
          id: userA.id,
          name: 'Usuário A editado',
          avatar_url: null,
          plan: 'Gratuito',
          status: null,
        }),
      ]);

      const persisted = await prisma.profile.findUnique({ where: { id: userA.id } });
      expect(persisted?.name).toBe('Usuário A editado');
    });
  });
});

/**
 * RLS de `simulation_sessions`/`simulation_messages` (Simulador de Carreira
 * — ver prisma/migrations/20260818090000_simulation_sessions/migration.sql).
 * Suíte separada da de cima (usuários/fixtures próprios) — é exatamente a
 * classe de teste que faltava antes desta correção: os GRANTs já estavam
 * certos (conferidos manualmente contra `information_schema.role_table_grants`
 * ao implementar), mas sem um teste automatizado como este não há proteção
 * contra regressão se alguém tocar na migration depois.
 */
describe('RLS — simulation_sessions, simulation_messages (integração real)', () => {
  let prisma: PrismaClient;
  let userA: TestUser;
  let userB: TestUser;
  const createdUserIds: string[] = [];
  let sessionA: { id: string };
  let sessionB: { id: string };
  let messageA: { id: string };

  beforeAll(async () => {
    prisma = testPrisma();

    [userA, userB] = await Promise.all([createTestUser('sim-a'), createTestUser('sim-b')]);
    createdUserIds.push(userA.id, userB.id);

    await Promise.all([seedUserData(prisma, userA.id), seedUserData(prisma, userB.id)]);

    // Seed via Prisma (role `postgres`/service role) — mesma forma que
    // `SimulatorService` grava essas linhas em produção; os testes de RLS em
    // si passam pelo PostgREST autenticado como usuário real (ver client
    // `clientAs`), nunca por este client de seed.
    [sessionA, sessionB] = await Promise.all([
      prisma.simulationSession.create({ data: { userId: userA.id, status: 'ongoing' } }),
      prisma.simulationSession.create({ data: { userId: userB.id, status: 'ongoing' } }),
    ]);

    messageA = await prisma.simulationMessage.create({
      data: {
        sessionId: sessionA.id,
        role: 'assistant',
        content: { narrative: 'Cena de teste.', choices: [{ id: 'a', label: 'Opção A' }], sceneStatus: 'ongoing' },
        turnNumber: 1,
      },
    });
  });

  afterAll(async () => {
    await Promise.allSettled(createdUserIds.map((id) => deleteTestUser(id)));
    await prisma.$disconnect();
  });

  describe('cenário 1 — usuário lê a própria sessão/mensagem', () => {
    it('lê a própria simulation_session', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('simulation_sessions')
        .select('id,user_id,profession_key,status')
        .eq('id', sessionA.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([{ id: sessionA.id, user_id: userA.id, profession_key: 'dev_software', status: 'ongoing' }]);
    });

    it('lê a própria simulation_message (via join implícito por session_id)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('simulation_messages')
        .select('id,session_id,role,turn_number')
        .eq('id', messageA.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([{ id: messageA.id, session_id: sessionA.id, role: 'assistant', turn_number: 1 }]);
    });
  });

  describe('cenário 2 — usuário NÃO lê a sessão/mensagem do outro (vazio, não erro)', () => {
    it('simulation_sessions: query filtrada pelo id da sessão de B devolve array vazio para A', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client.from('simulation_sessions').select('id').eq('id', sessionB.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);
    });

    it('simulation_messages: A não lê mensagens da sessão de B (RLS via subquery em session_id -> user_id)', async () => {
      const client = clientAs(userA.accessToken);
      const { data, error, status } = await client
        .from('simulation_messages')
        .select('id')
        .eq('session_id', sessionB.id);

      expect(error).toBeNull();
      expect(status).toBe(200);
      expect(data).toEqual([]);
    });
  });

  describe('cenário 3 — cliente comum não escreve em nenhuma das duas tabelas (só SELECT, escrita é só via backend/service role)', () => {
    it('INSERT em simulation_sessions é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('simulation_sessions')
        .insert({ id: randomUUID(), user_id: userA.id, profession_key: 'dev_software', status: 'ongoing' });

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('UPDATE em simulation_sessions (até na própria linha) é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('simulation_sessions')
        .update({ status: 'final' })
        .eq('id', sessionA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      const untouched = await prisma.simulationSession.findUnique({ where: { id: sessionA.id } });
      expect(untouched?.status).toBe('ongoing');
    });

    it('DELETE em simulation_sessions (até na própria linha) é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client.from('simulation_sessions').delete().eq('id', sessionA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      const stillExists = await prisma.simulationSession.findUnique({ where: { id: sessionA.id } });
      expect(stillExists).not.toBeNull();
    });

    it('INSERT em simulation_messages é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client.from('simulation_messages').insert({
        id: randomUUID(),
        session_id: sessionA.id,
        role: 'user',
        content: { choiceId: 'forjado', label: 'forjado' },
        turn_number: 1,
      });

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('UPDATE em simulation_messages (até na própria) é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client
        .from('simulation_messages')
        .update({ content: { narrative: 'adulterado', choices: [], sceneStatus: 'final' } })
        .eq('id', messageA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('DELETE em simulation_messages (até na própria) é negado', async () => {
      const client = clientAs(userA.accessToken);
      const { error, status } = await client.from('simulation_messages').delete().eq('id', messageA.id);

      expect(error).not.toBeNull();
      expect(status).toBeGreaterThanOrEqual(400);

      const stillExists = await prisma.simulationMessage.findUnique({ where: { id: messageA.id } });
      expect(stillExists).not.toBeNull();
    });
  });

  describe('cenário 4 — client anônimo (sem sessão de usuário) não lê nada', () => {
    it('simulation_sessions', async () => {
      const client = clientAs();
      const { data, error } = await client.from('simulation_sessions').select('id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });

    it('simulation_messages', async () => {
      const client = clientAs();
      const { data, error } = await client.from('simulation_messages').select('id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });
  });
});
