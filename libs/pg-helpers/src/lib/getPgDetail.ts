import { PgErrorLike } from '../types/PgErrorLike.js';

export const getPgDetail = (err: unknown): string =>
  (err as PgErrorLike)?.detail ??
  (err as PgErrorLike)?.driverError?.detail ??
  '';
