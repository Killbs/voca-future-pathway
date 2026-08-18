import { ApiHideProperty, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  MaxLength,
  Min,
  registerDecorator,
  ValidateIf,
  ValidateNested,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/** As 6 dimensões RIASEC — chaves fixas de `dimensionScores`. */
const RIASEC_DIMENSIONS = ['R', 'I', 'A', 'S', 'E', 'C'] as const;

/** Versões de algoritmo aceitas hoje. `v2` existe só para o Eneagrama
 * endurecido (docs/eneagrama-teste-completo.md) — RIASEC usa `v1` neste
 * corte. Lista fechada de propósito: sem isso, qualquer string era aceita
 * (já confirmado gravando 50+ caracteres sem erro), o que não tem
 * utilidade nenhuma como campo de versionamento. */
const ALGORITHM_VERSIONS = ['v1', 'v2'] as const;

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
 * Validação cruzada (depende de `testType` + `algorithmVersion` +
 * `resultTypeId` + `resultPayload` ao mesmo tempo — algo que um decorator
 * isolado de propriedade não expressa bem). Regra
 * (docs/eneagrama-teste-completo.md, seção 7 + docs/architecture.md,
 * "Generalização de test_results"):
 *   - `testType !== 'enneagram'`: sempre ok (regra não se aplica).
 *   - `algorithmVersion` ausente ou `'v1'`: `resultTypeId` é obrigatório —
 *     mesmo comportamento de sempre, sem mudança.
 *   - `algorithmVersion === 'v2'` (Eneagrama endurecido, empate possível):
 *     aceita `resultTypeId` presente (tipo único, com ou sem empate
 *     resolvido) OU `resultTypeId` ausente com `resultPayload` presente
 *     (empate real — ver `tiedTypeIds`). Não valida o shape completo do
 *     `resultPayload` da v2 aqui (isso é da tarefa que implementa o
 *     Eneagrama v2) — só não bloqueia a porta pro caso já documentado no
 *     schema.
 * Anexada a `enneagramResultShapeCheck` (não um campo real do payload —
 * ver comentário na propriedade) porque `@ValidateIf` só aceita um gate por
 * propriedade: colocar isso em cima de `resultTypeId` entraria em conflito
 * com o gate "válido apenas quando presente" que já existe lá.
 */
function IsValidEnneagramResultShape(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidEnneagramResultShape',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const dto = args.object as CreateTestResultDto;
          if ((dto.testType ?? 'enneagram') !== 'enneagram') return true;

          const algorithmVersion = dto.algorithmVersion ?? 'v1';
          if (algorithmVersion !== 'v2') {
            return typeof dto.resultTypeId === 'number';
          }
          return typeof dto.resultTypeId === 'number' || dto.resultPayload != null;
        },
        defaultMessage() {
          return (
            'testType="enneagram": resultTypeId é obrigatório (algorithmVersion "v1", ou "v2" sem ' +
            'empate); para "v2" com empate real, informe resultPayload no lugar de resultTypeId.'
          );
        },
      },
    });
  };
}

/**
 * POST /me/test-result — resultado de uma tentativa de um teste vocacional.
 * `testType` discrimina o formato do resto do payload:
 *   - `enneagram` (default): `answers` (um typeId 1-9 por pergunta) sempre
 *     obrigatório. `resultTypeId` é obrigatório para `algorithmVersion`
 *     "v1" (ou ausente); para "v2" (Eneagrama endurecido, ver
 *     docs/eneagrama-teste-completo.md) aceita `resultTypeId` OU
 *     `resultPayload` (empate real, ver `IsValidEnneagramResultShape`
 *     acima) — o cálculo em si continua rodando no front
 *     (`enneagramCalculator.ts` para v1); este endpoint só persiste o
 *     resultado já calculado.
 *   - `riasec`: `resultPayload` obrigatório, no formato
 *     `{ code, dimensionScores }` (ver RiasecResultPayloadDto).
 *
 * Importante: esta DTO só valida o *shape* do que foi enviado — não decide
 * sozinha o que é persistido. `MeService.addTestResult` força explicitamente
 * `resultTypeId`/`answers`/`resultPayload` para os valores corretos (ou
 * `null`/`[]`) conforme `testType`/`algorithmVersion` antes de gravar, então
 * um campo que "passa" na validação (porque não tem decorator para o
 * `testType` enviado, ex. `resultPayload` arbitrário com `testType:
 * "enneagram"`+`algorithmVersion: "v1"`) ainda assim não é persistido — ver
 * `MeService.computePersistedTestFields`.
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
      'Para testType="enneagram": sem validação de shape neste corte (v2 pode usá-lo para sinalizar empate); ' +
      'MeService descarta este campo na persistência quando algorithmVersion="v1" (nunca usado por v1).',
    type: RiasecResultPayloadDto,
  })
  @ValidateIf((dto: CreateTestResultDto) => dto.testType === 'riasec')
  @IsObject()
  @ValidateNested()
  @Type(() => RiasecResultPayloadDto)
  resultPayload?: RiasecResultPayloadDto;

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
}

export { ALGORITHM_VERSIONS, RIASEC_DIMENSIONS, RiasecDimensionScoresDto, RiasecResultPayloadDto };
