import { matches } from 'class-validator';
import {
  ValidationArguments,
  registerDecorator,
} from 'class-validator';

/** Type guard that checks if a value is a string containing a valid language tag (ISO 639-1 with optional ISO 3166-1 country code) or universal wildcard */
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
