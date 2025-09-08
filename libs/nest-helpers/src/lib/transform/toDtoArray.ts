import { ClassConstructor } from 'class-transformer';
import { toDto } from './toDto.js';

/** Convenience wrapper for transforming arrays of plain objects to arrays of DTO instances */
export const toDtoArray = <T, V extends object>(
  cls: ClassConstructor<T>,
  values: ReadonlyArray<V>
): T[] => toDto(cls, values);
