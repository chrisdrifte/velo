import { PgErrorLike } from '../types/PgErrorLike.js';

export const getPgCode = (err: unknown): string | undefined =>
  (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;
