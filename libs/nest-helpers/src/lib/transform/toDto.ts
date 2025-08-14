import { ClassConstructor, plainToInstance } from 'class-transformer';

export function toDto<T>(
  cls: ClassConstructor<T>,
  value: readonly object[]
): T[];
export function toDto<T>(cls: ClassConstructor<T>, value: object): T;
export function toDto<T>(cls: ClassConstructor<T>, value: unknown): T | T[] {
  return plainToInstance(cls, value as object | object[], {
    enableImplicitConversion: true,
  });
}
