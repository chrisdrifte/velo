/// <reference types="vite/client" />

type TupleStr = readonly string[];
type KeyOf<K extends TupleStr> = K[number];
type AnyEnv = Record<string, string | undefined>;

function runtimeEnv(): AnyEnv {
  return typeof window === 'undefined'
    ? (process.env as AnyEnv)
    : (import.meta as unknown as { env: AnyEnv }).env;
}

export function createEnv<K extends TupleStr>() {
  const env = runtimeEnv();
  const get = (key: KeyOf<K>) => env[key];

  return Object.freeze({
    required(key: KeyOf<K>): string {
      const val = get(key);
      if (val === undefined)
        throw new Error(`Missing environment variable: ${String(key)}`);
      return val;
    },
    optional(key: KeyOf<K>): string | undefined {
      return get(key);
    },
  });
}
