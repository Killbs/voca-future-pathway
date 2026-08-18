import { isMinorFromBirthDate } from './age';

describe('isMinorFromBirthDate', () => {
  const referenceNow = new Date('2026-08-17T12:00:00.000Z');

  it('devolve true para quem ainda não completou 18 anos', () => {
    const birthDate = new Date('2010-01-01T00:00:00.000Z');
    expect(isMinorFromBirthDate(birthDate, referenceNow)).toBe(true);
  });

  it('devolve false para quem já completou 18 anos', () => {
    const birthDate = new Date('2000-01-01T00:00:00.000Z');
    expect(isMinorFromBirthDate(birthDate, referenceNow)).toBe(false);
  });

  it('na fronteira exata dos 18 anos (mesmo dia), já não é mais menor (mesma regra da view: > , não >=)', () => {
    const birthDate = new Date('2008-08-17T00:00:00.000Z');
    expect(isMinorFromBirthDate(birthDate, referenceNow)).toBe(false);
  });

  it('um dia antes da fronteira dos 18 anos, ainda é menor', () => {
    const birthDate = new Date('2008-08-18T00:00:00.000Z');
    expect(isMinorFromBirthDate(birthDate, referenceNow)).toBe(true);
  });

  it('devolve false para data inválida (não é responsabilidade desta função rejeitar formato)', () => {
    expect(isMinorFromBirthDate(new Date('not-a-date'), referenceNow)).toBe(false);
  });
});
