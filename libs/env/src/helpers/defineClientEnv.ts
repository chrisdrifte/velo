import { EnvSchema } from '../lib/env.js';
import { ensureNodeEnv } from './ensureEnv.js';

const DEFAULTS = EnvSchema.parse({}) as Record<string, unknown>;

function readValue(key: string): string {
  const fromEnv = process?.env?.[key];
  if (fromEnv !== undefined && fromEnv !== '') return fromEnv;
  const def = DEFAULTS[key];
  return def === undefined || def === null ? '' : String(def);
}

function isStringArray(a: unknown[]): a is string[] {
  return a.every((v) => typeof v === 'string');
}

function getSchemaKeys(): string[] {
  // Prefer Zod's keyof() enumeration
  try {
    const schemaWithKeyof = EnvSchema as unknown as { keyof?: () => unknown };
    if (typeof schemaWithKeyof.keyof === 'function') {
      const k = schemaWithKeyof.keyof() as {
        options?: unknown[];
        _def?: { values?: unknown[]; options?: unknown[] };
      };
      const opts = k?.options ?? k?._def?.values ?? k?._def?.options ?? [];
      if (Array.isArray(opts) && isStringArray(opts) && opts.length) {
        return opts;
      }
    }
  } catch {
    // ignore and try fallbacks
  }

  // Fallback to direct shape
  const withDirectShape = EnvSchema as unknown as {
    shape?: Record<string, unknown>;
  };
  if (withDirectShape.shape && typeof withDirectShape.shape === 'object') {
    return Object.keys(withDirectShape.shape);
  }

  // Fallback to _def.shape()
  const withDefShape = EnvSchema as unknown as {
    _def?: { shape?: () => Record<string, unknown> };
  };
  const shapeFn = withDefShape._def?.shape;
  if (typeof shapeFn === 'function') {
    try {
      const s = shapeFn();
      if (s && typeof s === 'object') return Object.keys(s);
    } catch {
      // ignore and use last resort
    }
  }

  // Last resort: keys of parsed defaults
  return Object.keys(DEFAULTS);
}

/**
 * Builds a Vite `define` object mapping every *_PUBLIC key to a
 * compile-time constant: `"import.meta.env.${prefix}${KEY}" => JSON.stringify(value)`.
 *
 * Usage in vite.config.ts:
 *   define: defineClientEnv("VITE_")
 */
export function defineClientEnv(prefix = 'VITE_'): Record<string, string> {
  ensureNodeEnv();

  const out: Record<string, string> = {};
  for (const key of getSchemaKeys()) {
    if (!key.endsWith('_PUBLIC')) continue;
    const defineKey = `import.meta.env.${prefix}${key}`;
    out[defineKey] = JSON.stringify(readValue(key));
  }
  return out;
}
