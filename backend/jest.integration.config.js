/**
 * Config Jest separada para os testes de integração (contra Postgres/
 * Supabase local real — ver backend/README.md, seção "Testes de integração
 * (RLS)"). Deliberadamente distinta da config em package.json (`npm test`),
 * que roda só os specs unitários com Prisma/Supabase mockados em `src/`.
 */
module.exports = {
  displayName: 'integration',
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: 'test/.*\\.integration-spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  moduleFileExtensions: ['js', 'json', 'ts'],
  setupFiles: ['<rootDir>/test/support/load-env.ts'],
  // Vários round-trips de rede reais (Admin API, login, PostgREST, Prisma)
  // por teste — o timeout padrão de 5s do Jest é curto demais.
  testTimeout: 30000,
};
