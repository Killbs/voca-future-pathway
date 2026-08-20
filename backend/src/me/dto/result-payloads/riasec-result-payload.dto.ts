import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsString, Matches, Max, Min, ValidateNested } from 'class-validator';

/** As 6 dimensões RIASEC — chaves fixas de `dimensionScores`. */
export const RIASEC_DIMENSIONS = ['R', 'I', 'A', 'S', 'E', 'C'] as const;

/**
 * `resultPayload` para `testType = 'riasec'`: código de 3 letras (as 3
 * dimensões de maior score, ex. "RIA") + score por dimensão. O range de
 * cada score (0-100) é deliberadamente permissivo — a escala exata depende
 * de como o outro agente desenhar o instrumento (forma curta, ~24-30
 * itens); o que este DTO garante é só o *shape* (as 6 chaves presentes,
 * valores numéricos não-negativos), não a escala fina de pontuação.
 */
export class RiasecDimensionScoresDto {
  @ApiProperty() @IsNumber() @Min(0) @Max(100) R!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) I!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) A!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) S!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) E!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) C!: number;
}

export class RiasecResultPayloadDto {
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
