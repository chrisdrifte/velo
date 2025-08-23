import { EnvSchema, type Env } from '../lib/env.js';

// Cache schema defaults once
const DEFAULTS = EnvSchema.parse({}) as Record<string, unknown>;

/**
 * Read an env var on the Node side.
 * - Prefers process.env
 * - Falls back to the schema default (stringified)
 * - Returns '' if optional with no default
 */
export function nodeEnv<K extends keyof Env>(key: K): string {
  const k = String(key);
  const val = process.env[k];
  if (val !== undefined && val !== '') return val;

  const def = DEFAULTS[k];
  if (def === undefined || def === null) return '';
  return String(def);
}
