import { registerDecorator } from 'class-validator';

export function IsPlainObject() {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsPlainObject',
      target: target.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          return (
            typeof value === 'object' && value !== null && !Array.isArray(value)
          );
        },
      },
    });
  };
}
