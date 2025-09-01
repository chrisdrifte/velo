import {
  ValidationArguments,
  matches,
  registerDecorator,
} from 'class-validator';

export const isLanguageTag = (v: unknown): v is string =>
  typeof v === 'string' &&
  (v == '**' || matches(v, /^[a-z]{2}(?:-[A-Z]{2})?$/));

export function IsLanguage() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsLanguage',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return isLanguageTag(value);
        },
        defaultMessage(_: ValidationArguments) {
          return 'language must match xx or xx-XX';
        },
      },
    });
  };
}
