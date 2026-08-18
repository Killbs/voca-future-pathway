import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

/** As 6 dimensões RIASEC — chaves fixas de `dimensionScores`. */
const RIASEC_DIMENSIONS = ['R', 'I', 'A', 'S', 'E', 'C'] as const;

/**
 * `resultPayload` para `testType = 'riasec'`: código de 3 letras (as 3
 * dimensões de maior score, ex. "RIA") + score por dimensão. O range de
 * cada score (0-100) é deliberadamente permissivo — a escala exata depende
 * de como o outro agente desenhar o instrumento (forma curta, ~24-30
 * itens); o que este DTO garante é só o *shape* (as 6 chaves presentes,
 * valores numéricos não-negativos), não a escala fina de pontuação.
 */
class RiasecDimensionScoresDto {
  @ApiProperty() @IsNumber() @Min(0) @Max(100) R!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) I!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) A!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) S!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) E!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) C!: number;
}

class RiasecResultPayloadDto {
  @ApiProperty({
    description: 'Código de 3 letras RIASEC (as 3 dimensões de maior score), ex. "RIA".',
  })
  @IsString()
  @Matches(/^[RIASEC]{3}$/, {
    message: 'code deve ter exatamente 3 letras entre R, I, A, S, E, C (ex.: "RIA").',
  })
  code!: string;

  @ApiProperty({ type: RiasecDimensionScoresDto })
  @IsObject()
  @ValidateNested()
  @Type(() => RiasecDimensionScoresDto)
  dimensionScores!: RiasecDimensionScoresDto;
}

/**
 * POST /me/test-result — resultado de uma tentativa de um teste vocacional.
 * `testType` discrimina o formato do resto do payload:
 *   - `enneagram` (default): mesma validação de sempre — `resultTypeId`
 *     (1-9, compatível com src/data/enneagramTypes.ts) e `answers` (um
 *     typeId 1-9 por pergunta). O cálculo em si continua rodando no front
 *     (`enneagramCalculator.ts`); este endpoint só persiste o resultado já
 *     calculado. Cobre tanto Eneagrama v1 quanto v2 (endurecido, ver
 *     docs/eneagrama-teste-completo.md) quando há um único tipo dominante
 *     claro — resultado com asa/consistência/empate usa `resultPayload` em
 *     vez de/além destes campos (fora do escopo desta tarefa implementar).
 *   - `riasec`: `resultPayload` obrigatório, no formato
 *     `{ code, dimensionScores }` (ver RiasecResultPayloadDto).
 */
export class CreateTestResultDto {
  @ApiPropertyOptional({
    enum: ['enneagram', 'riasec'],
    default: 'enneagram',
    description: 'Discriminador do teste. Omitido = "enneagram" (compatibilidade com o formato antigo).',
  })
  @IsOptional()
  @IsIn(['enneagram', 'riasec'])
  testType?: 'enneagram' | 'riasec';

  @ApiPropertyOptional({
    default: 'v1',
    description: 'Versão do algoritmo de cálculo que gerou o resultado. Omitido = "v1".',
  })
  @IsOptional()
  @IsString()
  algorithmVersion?: string;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 9,
    description: 'Tipo de Eneagrama calculado (1-9). Obrigatório quando testType="enneagram".',
  })
  @ValidateIf((dto: CreateTestResultDto) => (dto.testType ?? 'enneagram') === 'enneagram')
  @IsInt()
  @Min(1)
  @Max(9)
  resultTypeId?: number;

  @ApiPropertyOptional({
    type: [Number],
    description:
      'Respostas brutas (um typeId 1-9 por pergunta, na ordem em que foram dadas) — guardadas para auditoria/reprocessamento futuro. Obrigatório quando testType="enneagram".',
  })
  @ValidateIf((dto: CreateTestResultDto) => (dto.testType ?? 'enneagram') === 'enneagram')
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(9, { each: true })
  answers?: number[];

  @ApiPropertyOptional({
    description:
      'Resultado computado que não cabe nas colunas acima. Obrigatório (formato RiasecResultPayloadDto) quando testType="riasec"; ignorado quando testType="enneagram" neste corte.',
    type: RiasecResultPayloadDto,
  })
  @ValidateIf((dto: CreateTestResultDto) => dto.testType === 'riasec')
  @IsObject()
  @ValidateNested()
  @Type(() => RiasecResultPayloadDto)
  resultPayload?: RiasecResultPayloadDto;
}

export { RIASEC_DIMENSIONS, RiasecDimensionScoresDto, RiasecResultPayloadDto };
