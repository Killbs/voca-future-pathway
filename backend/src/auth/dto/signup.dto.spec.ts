import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SignupDto } from './signup.dto';

async function validateBirthDate(birthDate: unknown) {
  const dto = plainToInstance(SignupDto, {
    email: 'a@a.com',
    password: 'senha1234',
    name: 'Ana',
    acceptedTerms: true,
    birthDate,
  });
  const errors = await validate(dto);
  return errors.find((e) => e.property === 'birthDate');
}

describe('SignupDto — birthDate', () => {
  it('aceita uma data passada em formato YYYY-MM-DD puro', async () => {
    expect(await validateBirthDate('2000-01-01')).toBeUndefined();
  });

  it('rejeita datas no futuro (não pode gravar is_minor mentiroso permanentemente)', async () => {
    expect(await validateBirthDate('2099-01-01')).toBeDefined();
  });

  it('rejeita datetime com timezone — evita deslocar o dia (fronteira dos 18 anos)', async () => {
    expect(await validateBirthDate('2008-08-18T23:30:00-03:00')).toBeDefined();
  });

  it('rejeita formato inválido', async () => {
    expect(await validateBirthDate('18/08/2008')).toBeDefined();
    expect(await validateBirthDate('not-a-date')).toBeDefined();
  });
});
