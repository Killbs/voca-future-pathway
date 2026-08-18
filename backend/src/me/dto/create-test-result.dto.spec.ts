import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTestResultDto } from './create-test-result.dto';

async function validateDto(body: Record<string, unknown>) {
  const dto = plainToInstance(CreateTestResultDto, body);
  return validate(dto);
}

describe('CreateTestResultDto — testType="enneagram" (default, formato antigo compatível)', () => {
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

  it('rejeita resultTypeId fora do range 1-9', async () => {
    const errors = await validateDto({ resultTypeId: 10, answers: [1] });
    expect(errors.find((e) => e.property === 'resultTypeId')).toBeDefined();
  });

  it('rejeita resultTypeId ausente quando testType=enneagram', async () => {
    const errors = await validateDto({ answers: [1, 2, 3] });
    expect(errors.find((e) => e.property === 'resultTypeId')).toBeDefined();
  });

  it('rejeita answers ausente/vazio quando testType=enneagram', async () => {
    const errors = await validateDto({ resultTypeId: 5, answers: [] });
    expect(errors.find((e) => e.property === 'answers')).toBeDefined();
  });

  it('rejeita answers com valor fora do range 1-9', async () => {
    const errors = await validateDto({ resultTypeId: 5, answers: [1, 2, 10] });
    expect(errors.find((e) => e.property === 'answers')).toBeDefined();
  });

  it('ignora resultPayload mesmo se enviado (não obrigatório/validado para enneagram neste corte)', async () => {
    const errors = await validateDto({
      resultTypeId: 5,
      answers: [1, 2, 3],
      resultPayload: { anything: 'goes' },
    });
    expect(errors.find((e) => e.property === 'resultPayload')).toBeUndefined();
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
  });
});

describe('CreateTestResultDto — testType inválido', () => {
  it('rejeita um testType fora de "enneagram"/"riasec"', async () => {
    const errors = await validateDto({ testType: 'career-anchors', resultTypeId: 5, answers: [1] });
    expect(errors.find((e) => e.property === 'testType')).toBeDefined();
  });
});
