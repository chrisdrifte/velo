import { ensureClientEnv, ensureNodeEnv } from './ensureEnv.js';

import { EnvData } from '../lib/EnvData.js';
import { envSchema } from '../lib/envSchema.js';

const DEFAULTS = envSchema.parse({}) as Record<string, unknown>;

function readDefault(key: string): string {
  const v = DEFAULTS[key];
  return v === undefined || v === null ? '' : String(v);
}

type ResolveArg<K extends keyof EnvData = keyof EnvData> =
  | K
  | { resolve: string };

type GlobalWithWindow = { window?: unknown };
type GlobalWithProcessEnv = {
  process?: { env?: Record<string, string | undefined> };
};
type TestGlobal = { __VITE_ENV__?: Record<string, string | undefined> };
type MaybeVite = { env?: Record<string, string | undefined> };

export function viteEnv<K extends keyof EnvData>(arg: ResolveArg<K>): string {
  // Avoid DOM typings; works in Node and browser.
  const isSSR = typeof (globalThis as GlobalWithWindow).window === 'undefined';

  if (isSSR) {
    ensureNodeEnv();
  } else {
    ensureClientEnv();
  }

  const readProcess = (k: string): string => {
    const env = (globalThis as GlobalWithProcessEnv).process?.env;
    const v = env?.[k];
    return v !== undefined && v !== '' ? v : readDefault(k);
  };

  const readVite = (k: string): string => {
    const testEnv = (globalThis as TestGlobal).__VITE_ENV__; // make available to tests
    const viteEnv =
      typeof import.meta !== 'undefined'
        ? (import.meta as unknown as MaybeVite).env
        : undefined;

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
