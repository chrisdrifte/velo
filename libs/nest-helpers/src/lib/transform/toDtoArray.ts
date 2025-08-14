import { ClassConstructor } from 'class-transformer';
import { toDto } from './toDto.js';

export const toDtoArray = <T, V extends object>(
  cls: ClassConstructor<T>,
  values: ReadonlyArray<V>
): T[] => toDto(cls, values);
