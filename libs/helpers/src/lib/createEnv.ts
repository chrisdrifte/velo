// env.ts (shared lib)

type TupleStr = readonly string[];
type KeyOf<K extends TupleStr> = K[number];
type AnyEnv = Record<string, string | undefined>;

export function createEnv<K extends TupleStr>(env: AnyEnv) {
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
