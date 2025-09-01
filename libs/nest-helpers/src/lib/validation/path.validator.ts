import { registerDecorator } from 'class-validator';

export const hasLeadingSlash = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.startsWith('/');

export function IsPathWithLeadingSlash() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsPathWithLeadingSlash',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && value.startsWith('/');
        },
      },
    });
  };
}
