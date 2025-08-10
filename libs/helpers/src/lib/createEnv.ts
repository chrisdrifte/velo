type TupleStr = readonly string[];
type KeyOf<K extends TupleStr> = K[number];

export function createEnv<K extends TupleStr>(
  source: NodeJS.ProcessEnv = process.env
) {
  const get = (key: KeyOf<K>) => source[key];

  return Object.freeze({
    required(key: KeyOf<K>): string {
      const val = get(key);
      if (val === undefined)
        throw new Error(`Missing environment variable: ${key}`);
      return val;
    },
    optional(key: KeyOf<K>): string | undefined {
      return get(key);
    },
  });
}
