import { PgErrorLike } from './PgErrorLike';

type PgConstraintLike = PgErrorLike & {
  constraint?: string;
  driverError?: { constraint?: string };
};

export const getPgConstraint = (err: unknown): string | undefined => {
  const e = err as PgConstraintLike;
  return e.constraint ?? e.driverError?.constraint;
};
