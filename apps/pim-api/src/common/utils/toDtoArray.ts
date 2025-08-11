import { ClassConstructor } from 'class-transformer';
import { toDto } from './toDto';

export const toDtoArray = <T, V>(cls: ClassConstructor<T>, values: V[]): T[] =>
  values.map((v) => toDto(cls, v));
