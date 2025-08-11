import { ClassConstructor, plainToInstance } from 'class-transformer';

export const toDto = <T, V>(cls: ClassConstructor<T>, value: V): T =>
  plainToInstance(cls, value as any, { enableImplicitConversion: true });
