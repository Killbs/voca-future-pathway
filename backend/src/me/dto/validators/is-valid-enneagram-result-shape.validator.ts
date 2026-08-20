import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import type { CreateTestResultDto } from '../create-test-result.dto';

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
 *     `resultPayload` da v2 aqui (isso é responsabilidade de
 *     `IsValidEnneagramV2ResultPayload`) — só não bloqueia a porta pro caso
 *     já documentado no schema.
 * Anexada a `enneagramResultShapeCheck` (não um campo real do payload —
 * ver comentário na propriedade em `CreateTestResultDto`) porque
 * `@ValidateIf` só aceita um gate por propriedade: colocar isso em cima de
 * `resultTypeId` entraria em conflito com o gate "válido apenas quando
 * presente" que já existe lá.
 */
export function IsValidEnneagramResultShape(validationOptions?: ValidationOptions) {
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
