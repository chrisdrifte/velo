import { PgErrorLike } from './PgErrorLike';

export const getPgCode = (err: unknown): string | undefined =>
  (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;
