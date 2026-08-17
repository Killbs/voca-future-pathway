import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsInt, Max, Min } from 'class-validator';

/**
 * POST /me/test-result — resultado de uma tentativa do teste vocacional
 * (Eneagrama, ver src/data/enneagramQuestions.ts no front). `resultTypeId`
 * precisa bater com um `id` válido de src/data/enneagramTypes.ts (1-9); o
 * cálculo em si (`enneagramCalculator.ts`) continua rodando no front — este
 * endpoint só persiste o resultado já calculado.
 */
export class CreateTestResultDto {
  @ApiProperty({ minimum: 1, maximum: 9, description: 'Tipo de Eneagrama calculado (1-9).' })
  @IsInt()
  @Min(1)
  @Max(9)
  resultTypeId!: number;

  @ApiProperty({
    type: [Number],
    description:
      'Respostas brutas (um typeId 1-9 por pergunta, na ordem em que foram dadas) — guardadas para auditoria/reprocessamento futuro.',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(9, { each: true })
  answers!: number[];
}
