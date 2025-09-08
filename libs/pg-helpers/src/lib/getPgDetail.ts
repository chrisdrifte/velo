import { PgErrorLike } from '../types/PgErrorLike.js';

/** Extracts PostgreSQL error detail message, returning empty string if not found */
export const getPgDetail = (err: unknown): string =>
  (err as PgErrorLike)?.detail ??
  (err as PgErrorLike)?.driverError?.detail ??
  '';
