#!/usr/bin/env node
'use strict';

// Guardrail de hook (PreToolUse) do projeto Seu Futuro:
// 1. Bloqueia edicao de migrations do Prisma ja commitadas (backend/prisma/migrations/**).
// 2. Bloqueia leitura/escrita de arquivos de credenciais (.env, .env.local, backend/.env),
//    exceto os *.env.example, que sao o template publico.
// Roda via `node`, nao bash, para funcionar igual em Windows/PowerShell e Unix.

const path = require('node:path');

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

function block(message) {
  process.stderr.write(message + '\n');
  process.exit(2);
}

function toRelPosix(filePath) {
  if (!filePath) return '';
  const abs = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  return path.relative(process.cwd(), abs).split(path.sep).join('/');
}

const MIGRATIONS_DIR = /^backend\/prisma\/migrations\//i;
const ENV_FILE = /(^|\/)\.env(\.[^/]+)?$/i;

function isProtectedEnvFile(rel) {
  if (!ENV_FILE.test(rel)) return false;
  return path.posix.basename(rel) !== '.env.example';
}

async function main() {
  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    process.exit(0);
  }

  const toolName = input.tool_name || '';
  const toolInput = input.tool_input || {};
  const filePath = toolInput.file_path;
  if (!filePath) process.exit(0);

  const rel = toRelPosix(filePath);

  if (toolName === 'Read') {
    if (isProtectedEnvFile(rel)) {
      block(
        `Bloqueado: leitura de "${rel}". Arquivos de credenciais (.env, .env.local, backend/.env) nao devem entrar no contexto do agente. Use *.env.example como referencia de shape das variaveis.`,
      );
    }
    process.exit(0);
  }

  if (toolName === 'Edit' || toolName === 'Write' || toolName === 'MultiEdit') {
    if (MIGRATIONS_DIR.test(rel)) {
      block(
        `Bloqueado: edicao direta em "${rel}". Migrations do Prisma ja commitadas nunca devem ser alteradas retroativamente. Rode "npx prisma migrate dev --name <nome>" dentro de backend/ para gerar uma nova migration.`,
      );
    }
    if (isProtectedEnvFile(rel)) {
      block(
        `Bloqueado: escrita em "${rel}". Arquivos de credenciais nao devem ser editados pelo agente. Edite manualmente fora da sessao; se for mudanca de shape/documentacao, ajuste o *.env.example correspondente.`,
      );
    }
  }

  process.exit(0);
}

main();
