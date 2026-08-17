# Backend — Seu Futuro

NestJS + Prisma sobre Postgres/Supabase. Ver `docs/architecture.md` na raiz do repo para o racional completo das decisões de arquitetura.

## Escopo deste corte

Auth real: signup, login/logout/sessão via Supabase, perfil (`GET/PATCH /me`), consentimentos (`POST /me/consents`) e exclusão de conta (`DELETE /me`).

## Setup local (passo a passo — nada disso foi provisionado automaticamente)

Este código foi escrito sem Docker nem Supabase CLI disponíveis no ambiente onde foi implementado. Para rodar de ponta a ponta:

1. **Instale Docker Desktop** (necessário para o Supabase local).
2. **Instale a Supabase CLI**: `npm install -g supabase` (ou veja https://supabase.com/docs/guides/cli).
3. Na raiz do repo, rode `supabase init` (se ainda não houver `supabase/` configurado) e `supabase start`. Isso sobe Postgres + Auth + Studio localmente e imprime as chaves (`anon key`, `service_role key`, `DATABASE_URL`, JWKS URL).
4. Copie `backend/.env.example` para `backend/.env` e preencha com os valores impressos pelo `supabase start`.
5. Instale as dependências: `cd backend && npm install`.
6. Gere o client Prisma: `npm run prisma:generate`.
7. Aplique a migration inicial (schema + RLS): `npm run prisma:migrate`, ou aplique manualmente `prisma/migrations/00000000000000_init/migration.sql` via `supabase db execute` / `psql`, já que ela foi escrita à mão (sem Postgres disponível para gerar via `prisma migrate dev`). **Antes de aplicar em qualquer ambiente com dado real, rode `npx prisma validate` e revise o SQL manualmente.**
8. `npm run start:dev` — API sobe em `http://localhost:3001`, Swagger em `/docs`.

## Para produção inicial (antes de AWS)

- Crie um projeto no [Supabase Cloud](https://supabase.com) (região São Paulo / `sa-east-1`).
- Aponte as mesmas variáveis de ambiente para os valores do projeto Cloud.
- Deploy do backend em Railway/Render/Fly.io (Docker) — não AWS ainda, ver `docs/architecture.md`.

## O que NÃO está implementado neste corte (deliberado)

- MFA (a seção correspondente no front foi escondida, não implementada).
- Reverificação de e-mail (troca de e-mail via `PersonalDataSection` fica como TODO explícito no front).
- Endpoint dedicado para editar CPF/nascimento/gênero (`sensitive_data`) — hoje só é lido via `GET /me` (como `isMinor`), não há `PATCH` para esses campos neste corte.
- Migração de achievements/mascotId/hobbies do mock.
- Infraestrutura AWS definitiva.

## Testes

`npm test` — cobre reconciliação de perfil órfão (signup parcialmente falho), cálculo de `isMinor` sempre derivado (nunca lido de coluna armazenada), exclusão de conta, e rejeição de token ausente/inválido/expirado pelo guard JWT.

Não foram criados testes de integração contra um Postgres/Supabase real (nenhum estava disponível neste ambiente) — os testes atuais são unitários, com Prisma e o client Supabase mockados.
