import { PgErrorLike } from '../types/PgErrorLike.js';

type PgConstraintLike = PgErrorLike & {
  constraint?: string;
  driverError?: { constraint?: string };
};

/** Extracts PostgreSQL constraint name from error object or its driverError property */
export const getPgConstraint = (err: unknown): string | undefined => {
  const e = err as PgConstraintLike;
  return e?.constraint ?? e?.driverError?.constraint;
};
