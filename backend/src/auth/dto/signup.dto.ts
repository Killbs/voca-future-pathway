import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsString, MinLength } from 'class-validator';
import { IsPastDateOnly } from '../../common/validators/is-past-date-only.validator';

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
   * Aceite obrigatório dos Termos de Uso e Política de Privacidade — vira
   * registro em `consents` (prova de consentimento LGPD). `false` rejeita o
   * signup, não é um campo opcional.
   */
  @ApiProperty({ description: 'Aceite dos Termos de Uso e da Política de Privacidade. Obrigatório.' })
  @IsBoolean()
  acceptedTerms!: boolean;
}
