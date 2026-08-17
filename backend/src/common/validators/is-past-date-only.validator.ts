import { registerDecorator, ValidationOptions } from 'class-validator';

/**
 * Valida que o valor é uma data em formato puro `YYYY-MM-DD` (sem hora/timezone
 * — evita que um offset desloque o dia, ex: "2008-08-18T23:30:00-03:00" virar
 * 2008-08-19 ao gravar em uma coluna `date`, o que erra `is_minor` por 1 dia
 * na fronteira dos 18 anos) e que não está no futuro.
 */
export function IsPastDateOnly(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isPastDateOnly',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
          }
          const date = new Date(`${value}T00:00:00.000Z`);
          return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now();
        },
        defaultMessage() {
          return 'birthDate deve estar no formato YYYY-MM-DD e não pode ser uma data futura.';
        },
      },
    });
  };
}
