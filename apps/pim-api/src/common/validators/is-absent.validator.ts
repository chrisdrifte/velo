import {
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

export function IsAbsent(
  validationOptions?: ValidationOptions
): PropertyDecorator {
  return (target: object, propertyKey: string | symbol): void => {
    const ctor = (target as { constructor: new (...args: never[]) => unknown })
      .constructor;

    registerDecorator({
      name: 'isAbsent',
      target: ctor,
      propertyName: propertyKey.toString(),
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return value === undefined || value === null;
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${args?.property ?? 'value'} must not be provided`;
        },
      },
    });
  };
}
