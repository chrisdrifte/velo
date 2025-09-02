import { z } from 'zod';
import { envSchema } from '../lib/envSchema.js';
import { type EnvData } from '../lib/EnvData.js';

// Parse defaults once — typed per schema; optionals may be undefined.
const DEFAULTS = envSchema.parse({}) as { [K in keyof EnvData]?: EnvData[K] };

// Access typed object shape (v4-safe via cast)
const OBJ = envSchema as unknown as z.ZodObject<z.ZodRawShape>;
const SHAPE: z.ZodRawShape = OBJ.shape;

let validatedNode = false;
let validatedClient = false;

function buildNodeInput(): Record<string, unknown> {
  const input: Record<string, unknown> = {};
  for (const key of Object.keys(SHAPE)) {
    const raw = process.env[key];
    if (raw === undefined) continue;

    // Use the default's typeof as a light hint for numeric coercion.
    // (Booleans in your schema use z.coerce.boolean(), so strings are fine.)
    const def = DEFAULTS[key as keyof EnvData];
    if (typeof def === 'number') {
      // Force number; NaN will fail EnvSchema.parse (desired).
      input[key] = Number(raw);
    } else {
      // Leave as string; schema handles url/string/boolean coercions/validations.
      input[key] = raw;
    }
  }
  return input;
}

function readViteEnvVar(publicKey: string): string {
  // Test override hook (used in unit tests)
  const g = globalThis as Record<string, unknown>;
  const testEnv = g.__VITE_ENV__ as Record<string, unknown> | undefined;
  const fromTest =
    testEnv && typeof testEnv[`VITE_${publicKey}`] === 'string'
      ? (testEnv[`VITE_${publicKey}`] as string)
      : undefined;
  if (fromTest !== undefined) return fromTest;

  // Real Vite environment
  // eslint-disable-next-line no-undef
  const meta = (import.meta as unknown as { env?: Record<string, unknown> })
    .env;
  const v =
    meta && typeof meta === 'object'
      ? (meta[`VITE_${publicKey}`] as unknown)
      : undefined;
  return typeof v === 'string' ? v : '';
}

/** Validate the Node/SSR environment once. Throws ZodError on failure. */
export function ensureNodeEnv(): void {
  if (validatedNode) return;
  const input = buildNodeInput();
  // Will throw if any present key violates the schema
  envSchema.parse(input);
  validatedNode = true;
}

/** Validate the CSR (browser) public env once. Throws ZodError on failure. */
export function ensureClientEnv(): void {
  if (validatedClient) return;

  // Only validate *_PUBLIC keys against provided values; others fall back to defaults.
  const partial: Record<string, unknown> = {};
  for (const key of Object.keys(SHAPE)) {
    if (!key.endsWith('_PUBLIC')) continue;
    const v = readViteEnvVar(key);
    if (v !== '') partial[key] = v;
  }

  // Let the full schema validate the subset we provide (URL checks, etc.);
  // missing keys will be filled via defaults/optionals.
  envSchema.parse(partial);
  validatedClient = true;
}
