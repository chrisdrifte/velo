import { PgErrorLike } from '../types/PgErrorLike.js';

/** Extracts PostgreSQL error code from error object or its driverError property */
export const getPgCode = (err: unknown): string | undefined =>
  (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;
