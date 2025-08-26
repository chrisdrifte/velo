import { matches } from 'class-validator';

export const isLanguageTag = (v: unknown): v is string =>
  typeof v === 'string' &&
  (v == '**' || matches(v, /^[a-z]{2}(?:-[A-Z]{2})?$/));
