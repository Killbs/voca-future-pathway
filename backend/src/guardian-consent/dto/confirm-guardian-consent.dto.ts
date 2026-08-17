import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ConfirmGuardianConsentDto {
  @ApiProperty({ description: 'Token cru recebido no link de confirmação (nunca o hash armazenado).' })
  @IsString()
  @MinLength(1)
  token!: string;
}
