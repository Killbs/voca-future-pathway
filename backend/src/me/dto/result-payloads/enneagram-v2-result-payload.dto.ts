import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Asa (wing) do Eneagrama v2 (docs/eneagrama-teste-completo.md, seção 6).
 * `kind: 'single'` exige `wingTypeId` (o adjacente com pontuação mais alta);
 * `kind: 'combined'` (empate entre as duas asas candidatas) exige
 * `candidateTypeIds` com os 2 tipos adjacentes, sem forçar escolha.
 */
export class EnneagramWingDto {
  @ApiProperty({ enum: ['single', 'combined'] })
  @IsIn(['single', 'combined'])
  kind!: 'single' | 'combined';

  @ApiProperty({ minimum: 1, maximum: 9, description: 'Tipo dominante ao qual esta asa se refere.' })
  @IsInt()
  @Min(1)
  @Max(9)
  dominantTypeId!: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 9, description: 'Obrigatório quando kind="single".' })
  @ValidateIf((dto: EnneagramWingDto) => dto.kind === 'single')
  @IsInt()
  @Min(1)
  @Max(9)
  wingTypeId?: number;

  @ApiPropertyOptional({
    type: [Number],
    description: 'Os 2 tipos adjacentes empatados. Obrigatório quando kind="combined".',
  })
  @ValidateIf((dto: EnneagramWingDto) => dto.kind === 'combined')
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(9, { each: true })
  candidateTypeIds?: number[];
}

/**
 * `resultPayload` para `testType = 'enneagram'` + `algorithmVersion = 'v2'`
 * (Eneagrama endurecido — docs/eneagrama-teste-completo.md, seções 5-7).
 * Shape fechado: os 4 campos abaixo são sempre exigidos (podem valer `null`
 * quando não aplicável, mas a chave precisa estar presente com o tipo
 * certo — não aceita omissão silenciosa nem chaves extras arbitrárias, ao
 * contrário do comportamento anterior a esta tarefa, que não validava nada).
 *
 *   - `wing`: `null` só quando `isTie=true` (seção 6 não define asa para
 *     resultado duplo); objeto `EnneagramWingDto` caso contrário.
 *   - `secondaryTendency`: typeId (1-9) quando o 2º lugar está a 1 ponto do
 *     1º (seção 7.1); `null` nos demais casos (inclusive quando `isTie`).
 *   - `isTie`: sempre um boolean.
 *   - `tiedTypeIds`: `null` quando `isTie=false`; array com 2+ typeIds
 *     quando `isTie=true` (seção 7.2 — resultado duplo).
 *   - `inconsistentTypeIds`: array (pode ser vazio) de typeIds marcados
 *     como inconsistentes pela seção 5.2 — nunca `null`/ausente.
 */
export class EnneagramV2ResultPayloadDto {
  @ApiProperty({ type: EnneagramWingDto, nullable: true })
  @ValidateIf((dto: EnneagramV2ResultPayloadDto) => dto.wing !== null)
  @IsObject()
  @ValidateNested()
  @Type(() => EnneagramWingDto)
  wing!: EnneagramWingDto | null;

  @ApiProperty({ minimum: 1, maximum: 9, nullable: true })
  @ValidateIf((dto: EnneagramV2ResultPayloadDto) => dto.secondaryTendency !== null)
  @IsInt()
  @Min(1)
  @Max(9)
  secondaryTendency!: number | null;

  @ApiProperty()
  @IsBoolean()
  isTie!: boolean;

  @ApiProperty({ type: [Number], nullable: true })
  @ValidateIf((dto: EnneagramV2ResultPayloadDto) => dto.isTie === true)
  @IsArray()
  @ArrayMinSize(2)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(9, { each: true })
  tiedTypeIds!: number[] | null;

  @ApiProperty({ type: [Number] })
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(9, { each: true })
  inconsistentTypeIds!: number[];
}
