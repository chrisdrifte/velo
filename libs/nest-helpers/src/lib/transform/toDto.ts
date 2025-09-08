import { ClassConstructor, plainToInstance } from 'class-transformer';

/**
 * Transforms plain objects to DTO instances using class-transformer with implicit conversion enabled.
 * Supports both single objects and arrays of objects with proper TypeScript overloads.
 */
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
