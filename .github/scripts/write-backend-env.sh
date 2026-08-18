#!/usr/bin/env bash
# Exporta as credenciais do Supabase local (geradas pelo `supabase start`, efêmeras,
# nunca tocam Supabase Cloud real) para `backend/.env`, mapeando pros nomes de
# variável documentados em `backend/.env.example`.
#
# `supabase status -o env` imprime linhas `KEY="value"` no stdout (uma linha de
# diagnóstico "Stopped services: [...]" vai para o stderr, então não precisa ser
# filtrada) — confirmado rodando localmente contra a CLI 2.114.0. As linhas são
# shell-assignments válidas, então dá pra `source` direto em vez de fazer parsing
# manual de texto.
set -euo pipefail

STATUS_FILE="$(mktemp)"
trap 'rm -f "$STATUS_FILE"' EXIT

supabase status -o env >"$STATUS_FILE"

# shellcheck disable=SC1090
source "$STATUS_FILE"

: "${API_URL:?supabase status -o env não devolveu API_URL}"
: "${DB_URL:?supabase status -o env não devolveu DB_URL}"
: "${ANON_KEY:?supabase status -o env não devolveu ANON_KEY}"
: "${SERVICE_ROLE_KEY:?supabase status -o env não devolveu SERVICE_ROLE_KEY}"

# Atenção: API_URL já vem como http://127.0.0.1:<porta> (não localhost) — é o
# valor de `api.ip_version`/`studio.api_url` em supabase/config.toml, e é o host
# que acaba no claim `iss` do JWT assinado pelo GoTrue local. Um mismatch aqui
# (ex.: usar `localhost` em vez de `127.0.0.1`) derruba todo request autenticado
# (bug real já corrigido nesta sessão — não reintroduzir).
cat >backend/.env <<EOF
DATABASE_URL="${DB_URL}"
SUPABASE_URL="${API_URL}"
SUPABASE_ANON_KEY="${ANON_KEY}"
SUPABASE_SERVICE_ROLE_KEY="${SERVICE_ROLE_KEY}"
SUPABASE_JWKS_URI="${API_URL}/auth/v1/.well-known/jwks.json"
SUPABASE_JWT_ISSUER="${API_URL}/auth/v1"
PORT=3001
NODE_ENV=test
FRONTEND_BASE_URL="http://localhost:8080"
ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-dummy-ci-value-not-a-real-key}"
EOF

echo "backend/.env escrito a partir de 'supabase status -o env' (SUPABASE_URL=${API_URL})"
