import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

/**
 * PATCH /me cobre só campos "de perfil comum". Dados sensíveis (CPF,
 * nascimento, gênero) têm endpoint próprio (fora do escopo deste corte) e
 * troca de e-mail é operação de auth (reverificação), não um PATCH aqui —
 * ver TODO em src/pages/settings/PersonalDataSection.tsx no front.
 */
export class UpdateMeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description:
      'Catch-all para campos ainda sem coluna própria (acessibilidade, notificações, tema, dados profissionais etc.)',
  })
  @IsOptional()
  @IsObject()
  preferences?: Record<string, unknown>;
}
