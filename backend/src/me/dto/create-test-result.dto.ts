import { ApiHideProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { EnneagramV2ResultPayloadDto } from './result-payloads/enneagram-v2-result-payload.dto';
import { RiasecResultPayloadDto } from './result-payloads/riasec-result-payload.dto';
import { IsValidEnneagramResultShape } from './validators/is-valid-enneagram-result-shape.validator';
import { IsValidEnneagramV2ResultPayload } from './validators/is-valid-enneagram-v2-result-payload.validator';

/** Versões de algoritmo aceitas hoje. `v2` existe só para o Eneagrama
 * endurecido (docs/eneagrama-teste-completo.md) — RIASEC usa `v1` neste
 * corte. Lista fechada de propósito: sem isso, qualquer string era aceita
 * (já confirmado gravando 50+ caracteres sem erro), o que não tem
 * utilidade nenhuma como campo de versionamento. */
export const ALGORITHM_VERSIONS = ['v1', 'v2'] as const;

/**
 * POST /me/test-result — resultado de uma tentativa de um teste vocacional.
 * `testType` discrimina o formato do resto do payload:
 *   - `enneagram` (default): `answers` (um typeId 1-9 por pergunta) sempre
 *     obrigatório. `resultTypeId` é obrigatório para `algorithmVersion`
 *     "v1" (ou ausente); para "v2" (Eneagrama endurecido, ver
 *     docs/eneagrama-teste-completo.md) aceita `resultTypeId` OU
 *     `resultPayload` (empate real, ver `IsValidEnneagramResultShape`) — o
 *     cálculo em si continua rodando no front (`enneagramCalculator.ts`
 *     para v1); este endpoint só persiste o resultado já calculado.
 *   - `riasec`: `resultPayload` obrigatório, no formato
 *     `{ code, dimensionScores }` (ver `RiasecResultPayloadDto`).
 *
 * Importante: esta DTO só valida o *shape* do que foi enviado — não decide
 * sozinha o que é persistido. `MeService.addTestResult` força explicitamente
 * `resultTypeId`/`answers`/`resultPayload` para os valores corretos (ou
 * `null`/`[]`) conforme `testType`/`algorithmVersion` antes de gravar, então
 * um campo que "passa" na validação (porque não tem decorator para o
 * `testType` enviado, ex. `resultPayload` arbitrário com `testType:
 * "enneagram"`+`algorithmVersion: "v1"`) ainda assim não é persistido — ver
 * `MeService.computePersistedTestFields`.
 *
 * As DTOs de `resultPayload` por teste (`RiasecResultPayloadDto`,
 * `EnneagramV2ResultPayloadDto`) e os dois validators de validação cruzada
 * vivem em `./result-payloads/` e `./validators/` — arquivo mantido enxuto
 * de propósito (era um único arquivo de ~380 linhas misturando as 3
 * preocupações; ver docs/code-review-solid.md).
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
    enum: ALGORITHM_VERSIONS,
    default: 'v1',
    description: 'Versão do algoritmo de cálculo que gerou o resultado. Omitido = "v1".',
  })
  @IsOptional()
  @IsString()
  @IsIn(ALGORITHM_VERSIONS)
  @MaxLength(10)
  algorithmVersion?: string;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 9,
    description:
      'Tipo de Eneagrama calculado (1-9). Obrigatório quando testType="enneagram" e algorithmVersion="v1" (default); ' +
      'opcional em "v2" quando há empate real (ver resultPayload).',
  })
  @ValidateIf((dto: CreateTestResultDto) => (dto.testType ?? 'enneagram') === 'enneagram' && dto.resultTypeId !== undefined)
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
      'Resultado computado que não cabe nas colunas acima. Obrigatório (formato RiasecResultPayloadDto) quando testType="riasec". ' +
      'Para testType="enneagram"+algorithmVersion="v2" (Eneagrama endurecido): opcional quando resultTypeId está ' +
      'presente (tipo único), obrigatório quando ausente (empate real) — shape validado como ' +
      'EnneagramV2ResultPayloadDto (ver IsValidEnneagramV2ResultPayload) quando enviado. ' +
      'MeService descarta este campo na persistência quando algorithmVersion="v1" (nunca usado por v1).',
    type: RiasecResultPayloadDto,
  })
  @ValidateIf((dto: CreateTestResultDto) => dto.testType === 'riasec')
  @IsObject()
  @ValidateNested()
  @Type(() => RiasecResultPayloadDto)
  resultPayload?: RiasecResultPayloadDto | EnneagramV2ResultPayloadDto;

  /**
   * Não é um campo do payload — existe só para anexar a validação cruzada
   * `IsValidEnneagramResultShape` (depende de vários campos ao mesmo
   * tempo). Nunca enviado pelo client, nunca lido por MeService;
   * `whitelist: true` no ValidationPipe global remove esta chave do corpo
   * transformado de qualquer forma antes de chegar no controller.
   */
  @ApiHideProperty()
  @IsValidEnneagramResultShape()
  readonly enneagramResultShapeCheck?: never;

  /**
   * Segunda propriedade dummy, mesmo racional da anterior — precisa ser
   * separada porque `@ValidateIf` só aceita um gate por propriedade
   * decorada, e esta validação cruzada (shape de `resultPayload` para
   * Eneagrama v2) tem uma condição de gate diferente da anterior.
   */
  @ApiHideProperty()
  @IsValidEnneagramV2ResultPayload()
  readonly enneagramV2PayloadShapeCheck?: never;
}

export { RIASEC_DIMENSIONS, RiasecDimensionScoresDto, RiasecResultPayloadDto } from './result-payloads/riasec-result-payload.dto';
export { EnneagramWingDto, EnneagramV2ResultPayloadDto } from './result-payloads/enneagram-v2-result-payload.dto';
