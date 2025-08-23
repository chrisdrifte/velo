import { EnvSchema } from '../lib/env.js';

const DEFAULTS = EnvSchema.parse({}) as Record<string, unknown>;

function readValue(key: string): string {
  const fromEnv = process?.env?.[key];
  if (fromEnv !== undefined && fromEnv !== '') return fromEnv;
  const def = DEFAULTS[key];
  return def === undefined || def === null ? '' : String(def);
}

function getSchemaKeys(): string[] {
  try {
    const k: any = (EnvSchema as any).keyof?.();
    const opts: string[] =
      k?.options ?? k?._def?.values ?? k?._def?.options ?? [];
    if (Array.isArray(opts) && opts.length) return opts;
  } catch {
    // do nothing
  }
  const shape: any =
    (EnvSchema as any).shape ?? (EnvSchema as any)._def?.shape?.();
  if (shape) return Object.keys(shape);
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
  const out: Record<string, string> = {};
  for (const key of getSchemaKeys()) {
    if (!key.endsWith('_PUBLIC')) continue;
    const defineKey = `import.meta.env.${prefix}${key}`;
    out[defineKey] = JSON.stringify(readValue(key));
  }
  return out;
}
