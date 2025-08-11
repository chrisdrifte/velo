import {
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

export function IsAbsent(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'isAbsent',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          return value === undefined || value === null;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must not be provided`;
        },
      },
    });
  };
}
