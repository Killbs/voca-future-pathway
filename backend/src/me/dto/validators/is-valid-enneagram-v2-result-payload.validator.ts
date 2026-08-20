import { plainToInstance } from 'class-transformer';
import { registerDecorator, validateSync, ValidationArguments, ValidationOptions } from 'class-validator';
import type { CreateTestResultDto } from '../create-test-result.dto';
import { EnneagramV2ResultPayloadDto } from '../result-payloads/enneagram-v2-result-payload.dto';

/**
 * Validação cruzada do shape de `resultPayload` para Eneagrama v2 — não dá
 * pra usar `@ValidateNested()+@Type()` direto em `resultPayload` porque essa
 * propriedade já tem `@Type(() => RiasecResultPayloadDto)` para o caso RIASEC
 * (class-transformer só aceita um alvo de transformação por propriedade).
 * Em vez disso, instancia `EnneagramV2ResultPayloadDto` manualmente e roda
 * `validateSync` sobre ela — mesmo padrão de custom validator já usado em
 * `IsValidEnneagramResultShape`.
 *
 * Fecha o achado não-bloqueante da tarefa anterior (generalização de
 * `test_results`): antes desta função, qualquer JSONB passava para
 * `testType="enneagram"`+`algorithmVersion="v2"` sem nenhuma validação de
 * shape — só a presença de `resultTypeId` OU `resultPayload` era checada
 * (`IsValidEnneagramResultShape`), nunca o conteúdo de `resultPayload`.
 */
export function IsValidEnneagramV2ResultPayload(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidEnneagramV2ResultPayload',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const dto = args.object as CreateTestResultDto;
          const testType = dto.testType ?? 'enneagram';
          const algorithmVersion = dto.algorithmVersion ?? 'v1';

          if (testType !== 'enneagram' || algorithmVersion !== 'v2') return true;
          // resultPayload é opcional em v2 quando resultTypeId está presente
          // (tipo único, sem empate) — IsValidEnneagramResultShape já garante
          // que pelo menos um dos dois existe; aqui só validamos o shape
          // quando resultPayload de fato foi enviado.
          if (dto.resultPayload == null) return true;

          const instance = plainToInstance(EnneagramV2ResultPayloadDto, { ...dto.resultPayload });
          const nestedErrors = validateSync(instance, { whitelist: true, forbidNonWhitelisted: false });
          return nestedErrors.length === 0;
        },
        defaultMessage() {
          return (
            'resultPayload inválido para Eneagrama v2 — formato esperado: { wing, secondaryTendency, isTie, ' +
            'tiedTypeIds, inconsistentTypeIds } (ver docs/eneagrama-teste-completo.md, seções 5-7).'
          );
        },
      },
    });
  };
}
