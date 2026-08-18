import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsString, MinLength, ValidateIf } from 'class-validator';
import { IsPastDateOnly } from '../../common/validators/is-past-date-only.validator';
import { isMinorFromBirthDate } from '../../common/age';

export class SignupDto {
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  name!: string;

  /**
   * Necessário pra derivar `is_minor` em sensitive_data (ver
   * docs/architecture.md — "Auth e base de plataforma"). Sem isso, a
   * proteção a menores desenhada na arquitetura nunca é acionada.
   */
  @ApiProperty({ description: 'Data de nascimento, formato YYYY-MM-DD (sem hora/timezone). Não pode ser futura.' })
  @IsPastDateOnly()
  birthDate!: string;

  /**
   * Obrigatório só quando `birthDate` resulta em usuário menor de idade —
   * mesma regra usada em `sensitive_data_with_minor_flag` (duplicada em
   * `backend/src/common/age.ts`, ver o comentário lá para o porquê). Sem
   * isso, um menor conseguiria se cadastrar sem nenhum jeito de o
   * responsável ser notificado (docs/backlog.md, item P0 "Gating de
   * features para menor + consentimento do responsável").
   *
   * `ValidateIf` roda antes de saber se `birthDate` em si é válido — se
   * `birthDate` for inválido/não-parseável, `isMinorFromBirthDate` devolve
   * `false` (não bloqueia neste campo; o erro de formato já vem de
   * `IsPastDateOnly` acima).
   */
  @ApiProperty({
    required: false,
    description:
      'E-mail do responsável. Obrigatório quando birthDate indica menor de idade (ver backend/src/common/age.ts).',
  })
  @ValidateIf((dto: SignupDto) => isMinorFromBirthDate(new Date(dto.birthDate)))
  @IsEmail(
    {},
    { message: 'guardianEmail é obrigatório e deve ser um e-mail válido quando o titular do cadastro é menor de idade.' },
  )
  guardianEmail?: string;

  /**
   * Aceite obrigatório dos Termos de Uso e Política de Privacidade — vira
   * registro em `consents` (prova de consentimento LGPD). `false` rejeita o
   * signup, não é um campo opcional.
   */
  @ApiProperty({ description: 'Aceite dos Termos de Uso e da Política de Privacidade. Obrigatório.' })
  @IsBoolean()
  acceptedTerms!: boolean;
}
