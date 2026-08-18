import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/**
 * POST /simulator/sessions/:id/messages — corpo enxugado de propósito:
 * `choiceId` é o `id` de uma das opções (`choices`) da última cena da
 * sessão, nunca texto livre. `SimulatorService.submitChoice` valida contra
 * as opções realmente oferecidas antes de gerar a próxima cena — o usuário
 * nunca digita algo que o modelo interpreta como instrução (elimina a
 * maior superfície de prompt injection nesta feature).
 */
export class SubmitChoiceDto {
  @ApiProperty({ description: 'id de uma das `choices` retornadas na última cena da sessão.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  choiceId!: string;
}
