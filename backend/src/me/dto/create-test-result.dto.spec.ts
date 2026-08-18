import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTestResultDto } from './create-test-result.dto';

async function validateDto(body: Record<string, unknown>) {
  const dto = plainToInstance(CreateTestResultDto, body);
  return validate(dto);
}

/**
 * A validação "resultTypeId é obrigatório pra Eneagrama v1" é uma
 * verificação cruzada (depende de testType+algorithmVersion+resultTypeId+
 * resultPayload ao mesmo tempo — ver `IsValidEnneagramResultShape` no DTO),
 * então o erro aparece na propriedade dummy `enneagramResultShapeCheck`,
 * não em `resultTypeId` — `resultTypeId` só valida tipo/range (1-9) quando
 * está presente.
 */
function shapeError(errors: Awaited<ReturnType<typeof validateDto>>) {
  return errors.find((e) => e.property === 'enneagramResultShapeCheck');
}

describe('CreateTestResultDto — testType="enneagram", algorithmVersion="v1" (default, formato antigo compatível)', () => {
  it('aceita o formato antigo sem testType/algorithmVersion no body (default para enneagram/v1)', async () => {
    const errors = await validateDto({ resultTypeId: 6, answers: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
    expect(errors).toHaveLength(0);
  });

  it('aceita testType="enneagram" explícito', async () => {
    const errors = await validateDto({
      testType: 'enneagram',
      resultTypeId: 6,
      answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    });
    expect(errors).toHaveLength(0);
  });

  it('rejeita resultTypeId fora do range 1-9 (quando presente)', async () => {
    const errors = await validateDto({ resultTypeId: 10, answers: [1] });
    expect(errors.find((e) => e.property === 'resultTypeId')).toBeDefined();
  });

  it('rejeita resultTypeId ausente quando testType=enneagram e algorithmVersion="v1" (default)', async () => {
    const errors = await validateDto({ answers: [1, 2, 3] });
    expect(shapeError(errors)).toBeDefined();
  });

  it('rejeita answers ausente/vazio quando testType=enneagram', async () => {
    const errors = await validateDto({ resultTypeId: 5, answers: [] });
    expect(errors.find((e) => e.property === 'answers')).toBeDefined();
  });

  it('rejeita answers com valor fora do range 1-9', async () => {
    const errors = await validateDto({ resultTypeId: 5, answers: [1, 2, 10] });
    expect(errors.find((e) => e.property === 'answers')).toBeDefined();
  });

  it('a validação do DTO passa mesmo com resultPayload arbitrário (não há decorator de shape pra enneagram) — mas isso NÃO significa que será persistido: MeService.computePersistedTestFields descarta resultPayload pra algorithmVersion="v1" (ver me.service.spec.ts)', async () => {
    const errors = await validateDto({
      resultTypeId: 5,
      answers: [1, 2, 3],
      resultPayload: { anything: 'goes' },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeUndefined();
  });
});

describe('CreateTestResultDto — testType="enneagram", algorithmVersion="v2" (Eneagrama endurecido, empate possível)', () => {
  it('aceita resultTypeId presente (tipo único, sem empate) mesmo sem resultPayload', async () => {
    const errors = await validateDto({
      testType: 'enneagram',
      algorithmVersion: 'v2',
      resultTypeId: 6,
      answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
    });
    expect(errors).toHaveLength(0);
  });

  it('aceita resultTypeId ausente quando resultPayload está presente (empate real — ver tiedTypeIds)', async () => {
    const errors = await validateDto({
      testType: 'enneagram',
      algorithmVersion: 'v2',
      answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
      resultPayload: { isTie: true, tiedTypeIds: [3, 6] },
    });
    expect(errors).toHaveLength(0);
  });

  it('rejeita quando resultTypeId E resultPayload estão ausentes (não dá pra saber o resultado)', async () => {
    const errors = await validateDto({
      testType: 'enneagram',
      algorithmVersion: 'v2',
      answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
    });
    expect(shapeError(errors)).toBeDefined();
  });

  it('não valida o shape completo do resultPayload da v2 (fica pra tarefa que implementa o Eneagrama v2) — só não bloqueia a porta', async () => {
    const errors = await validateDto({
      testType: 'enneagram',
      algorithmVersion: 'v2',
      answers: [1],
      resultPayload: { qualquerCoisa: true },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeUndefined();
  });
});

describe('CreateTestResultDto — algorithmVersion', () => {
  it('aceita "v1" e "v2"', async () => {
    const v1 = await validateDto({ algorithmVersion: 'v1', resultTypeId: 5, answers: [1] });
    expect(v1.find((e) => e.property === 'algorithmVersion')).toBeUndefined();

    const v2 = await validateDto({
      algorithmVersion: 'v2',
      testType: 'enneagram',
      resultTypeId: 5,
      answers: [1],
    });
    expect(v2.find((e) => e.property === 'algorithmVersion')).toBeUndefined();
  });

  it('rejeita uma versão fora de "v1"/"v2"', async () => {
    const errors = await validateDto({
      algorithmVersion: 'v3-nao-existe',
      resultTypeId: 5,
      answers: [1],
    });
    expect(errors.find((e) => e.property === 'algorithmVersion')).toBeDefined();
  });

  it('rejeita uma string absurdamente longa mesmo que IsIn já rejeitasse (defesa em profundidade — validador gravou 50 caracteres antes desta correção)', async () => {
    const errors = await validateDto({
      algorithmVersion: 'v'.repeat(50),
      resultTypeId: 5,
      answers: [1],
    });
    expect(errors.find((e) => e.property === 'algorithmVersion')).toBeDefined();
  });
});

describe('CreateTestResultDto — testType="riasec"', () => {
  const validDimensionScores = { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 };

  it('aceita um payload RIASEC válido, sem resultTypeId/answers', async () => {
    const errors = await validateDto({
      testType: 'riasec',
      resultPayload: { code: 'RIA', dimensionScores: validDimensionScores },
    });
    expect(errors).toHaveLength(0);
  });

  it('rejeita resultPayload ausente quando testType=riasec', async () => {
    const errors = await validateDto({ testType: 'riasec' });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeDefined();
  });

  it('rejeita code fora do padrão de 3 letras RIASEC', async () => {
    const errors = await validateDto({
      testType: 'riasec',
      resultPayload: { code: 'XYZ', dimensionScores: validDimensionScores },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeDefined();
  });

  it('rejeita dimensionScores com chave faltando', async () => {
    const { C, ...missingC } = validDimensionScores;
    const errors = await validateDto({
      testType: 'riasec',
      resultPayload: { code: 'RIA', dimensionScores: missingC },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeDefined();
  });

  it('rejeita dimensionScores com valor não numérico', async () => {
    const errors = await validateDto({
      testType: 'riasec',
      resultPayload: { code: 'RIA', dimensionScores: { ...validDimensionScores, R: 'alta' } },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeDefined();
  });

  it('não exige resultTypeId/answers quando testType=riasec (mesmo se ausentes)', async () => {
    const errors = await validateDto({
      testType: 'riasec',
      resultPayload: { code: 'RIA', dimensionScores: validDimensionScores },
    });
    expect(errors.find((e) => e.property === 'resultTypeId')).toBeUndefined();
    expect(errors.find((e) => e.property === 'answers')).toBeUndefined();
    expect(shapeError(errors)).toBeUndefined();
  });
});

describe('CreateTestResultDto — testType inválido', () => {
  it('rejeita um testType fora de "enneagram"/"riasec"', async () => {
    const errors = await validateDto({ testType: 'career-anchors', resultTypeId: 5, answers: [1] });
    expect(errors.find((e) => e.property === 'testType')).toBeDefined();
  });
});
