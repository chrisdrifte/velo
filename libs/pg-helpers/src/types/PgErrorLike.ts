export type PgErrorLike = {
  code?: string;
  detail?: string;
  driverError?: { code?: string; detail?: string };
};
