import { EnvSchema, type Env } from '../lib/env.js';

const DEFAULTS = EnvSchema.parse({}) as Record<string, unknown>;

function readDefault(key: string): string {
  const v = DEFAULTS[key];
  return v === undefined || v === null ? '' : String(v);
}

type ResolveArg<K extends keyof Env = keyof Env> = K | { resolve: string };

export function viteEnv<K extends keyof Env>(arg: ResolveArg<K>): string {
  // Avoid DOM typings; works in Node and browser.
  const isSSR = typeof (globalThis as any).window === 'undefined';

  const readProcess = (k: string) => {
    const v = (process?.env as any)?.[k];
    return v !== undefined && v !== '' ? v : readDefault(k);
  };

  const readVite = (k: string) => {
    const testEnv = (globalThis as any).__VITE_ENV__; // make available to tests

    const viteEnv = (
      typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined
    ) as any;

    const source = testEnv ?? viteEnv;
    const v = source?.[`VITE_${k}`];
    return v ?? '';
  };

  if (typeof arg === 'string') {
    return isSSR ? readProcess(arg) : readVite(arg);
  }

  const base = String(arg.resolve);
  const internalKey = `${base}_INTERNAL`;
  const publicKey = `${base}_PUBLIC`;

  return isSSR ? readProcess(internalKey) : readVite(publicKey);
}
