/**
 * Duplicata deliberada da regra de maioridade usada na view
 * `sensitive_data_with_minor_flag` (ver
 * prisma/migrations/00000000000000_init/migration.sql:
 * `birth_date > CURRENT_DATE - INTERVAL '18 years'`).
 *
 * Por que duplicar em vez de reusar: o backend precisa decidir se
 * `guardianEmail` é obrigatório (`SignupDto`) ANTES de qualquer escrita no
 * Postgres — a view só existe do lado do banco e só é consultável depois
 * que a linha de `sensitive_data` já existe. Não há como perguntar ao
 * Postgres "essa data tornaria alguém menor?" sem já ter gravado o dado.
 *
 * Se a regra de maioridade mudar, atualize os dois lugares (aqui e a view
 * SQL) — não há um jeito de garantir isso automaticamente sem introduzir
 * uma dependência de runtime do backend no schema do banco só para esse
 * cálculo, o que não se paga para uma regra de um ano-limite fixo.
 */
export function isMinorFromBirthDate(birthDate: Date, now: Date = new Date()): boolean {
  if (Number.isNaN(birthDate.getTime())) {
    // Data inválida: não é papel desta função rejeitar o formato (isso é
    // responsabilidade de IsPastDateOnly no DTO) — só não afirma "é menor"
    // sobre um valor que não conseguimos interpretar.
    return false;
  }

  // Postgres compara `birth_date` (coluna DATE, sem hora) com `CURRENT_DATE`
  // (também sem hora) — zera o horário dos dois lados aqui para não deixar
  // o horário do momento em que este código roda deslocar o resultado bem
  // na fronteira do dia em que alguém completa 18 anos.
  const birthDateOnly = Date.UTC(birthDate.getUTCFullYear(), birthDate.getUTCMonth(), birthDate.getUTCDate());
  const eighteenYearsAgo = Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate());

  return birthDateOnly > eighteenYearsAgo;
}
