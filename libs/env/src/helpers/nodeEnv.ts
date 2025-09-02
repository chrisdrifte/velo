import { EnvData } from '../lib/EnvData.js';
import { ensureNodeEnv } from './ensureEnv.js';
import { envSchema } from '../lib/envSchema.js';

// Some node specific env may be passed in
type ExtendedEnv = EnvData & {
  NODE_ENV: 'development' | 'production' | undefined;
  HOST: string | undefined;
  PORT: string | undefined;
};

// Defaults are fully typed per schema; optionals may be undefined.
const DEFAULTS = envSchema.parse({}) as {
  [K in keyof ExtendedEnv]?: ExtendedEnv[K];
};

function parseNumber(input: string): number | null {
  const n = Number(input);
  return Number.isFinite(n) ? n : null;
}

function parseBoolean(input: string): boolean | null {
  const s = input.trim().toLowerCase();
  if (['1', 'true', 'yes', 'y', 'on'].includes(s)) return true;
  if (['0', 'false', 'no', 'n', 'off'].includes(s)) return false;
  return null;
}

/**
 * Typed Node-side env reader:
 * - Validates the environment once (throws ZodError on first bad value).
 * - If process.env has a value, coerce it based on the schema's default type for the key.
 * - If no default exists (optional), return undefined when unset; when set, best-effort parse
 *   booleans/numbers, otherwise return the raw string.
 * - If unset, return the schema default (already correctly typed).
 */
export function nodeEnv<K extends keyof ExtendedEnv>(key: K): ExtendedEnv[K] {
  ensureNodeEnv();

  const k = String(key);
  const raw = process.env[k];
  const def = DEFAULTS[key];

  if (raw !== undefined && raw !== '') {
    if (typeof def === 'number') {
      const n = parseNumber(raw);
      if (n !== null) return n as ExtendedEnv[K];
      // If unparsable, fall back to default (which could be undefined for non-number optionals)
      return def as ExtendedEnv[K];
    }
    if (typeof def === 'boolean') {
      const b = parseBoolean(raw);
      if (b !== null) return b as ExtendedEnv[K];
      return def as ExtendedEnv[K];
    }
    if (typeof def === 'string') {
      return raw as ExtendedEnv[K];
    }

    // Optional with no default: best-effort parse
    const b = parseBoolean(raw);
    if (b !== null) return b as ExtendedEnv[K];
    const n = parseNumber(raw);
    if (n !== null) return n as ExtendedEnv[K];
    return raw as unknown as ExtendedEnv[K];
  }

  // Unset → return typed default (or undefined for optionals without defaults)
  return def as ExtendedEnv[K];
}
