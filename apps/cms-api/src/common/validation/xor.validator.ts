import {
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

export function ExactlyOne(
  keys: readonly string[],
  options?: ValidationOptions
) {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'ExactlyOne',
      target: target.constructor,
      propertyName,
      constraints: [keys],
      options,
      validator: {
        validate(_: unknown, args: ValidationArguments) {
          const [fields] = args.constraints as [string[]];
          const obj = args.object as Record<string, unknown>;
          let count = 0;
          for (const k of fields)
            if (obj[k] !== undefined && obj[k] !== null) count++;
          return count === 1;
        },
        defaultMessage(args: ValidationArguments) {
          const [fields] = args.constraints as [string[]];
          return `Exactly one of ${fields.join(', ')} must be provided.`;
        },
      },
    });
  };
}

export function NotBoth(keys: readonly string[], options?: ValidationOptions) {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'NotBoth',
      target: target.constructor,
      propertyName,
      constraints: [keys],
      options,
      validator: {
        validate(_: unknown, args: ValidationArguments) {
          const [fields] = args.constraints as [string[]];
          const obj = args.object as Record<string, unknown>;
          const present = fields.filter(
            (k) => obj[k] !== undefined && obj[k] !== null
          );
          return present.length <= 1;
        },
        defaultMessage(args: ValidationArguments) {
          const [fields] = args.constraints as [string[]];
          return `At most one of ${fields.join(', ')} can be provided.`;
        },
      },
    });
  };
}
