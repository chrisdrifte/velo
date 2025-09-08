/** 
 * Converts a value to a stable JSON string by sorting object keys recursively.
 * Preserves array order while ensuring consistent object property ordering.
 * Throws TypeError for circular references.
 */
export function stableStringify(value: unknown): string {
  const seen = new WeakSet<object>();
  return JSON.stringify(value, (_k, v) => {
    if (v && typeof v === 'object') {
      // cycle detection (objects & arrays)
      if (seen.has(v as object)) {
        throw new TypeError('Converting circular structure to JSON');
      }
      seen.add(v as object);

      // deep-sort plain objects only (keep arrays order)
      if (!Array.isArray(v)) {
        const obj = v as Record<string, unknown>;
        return Object.keys(obj)
          .sort()
          .reduce((acc, key) => {
            (acc as any)[key] = obj[key];
            return acc;
          }, {} as Record<string, unknown>);
      }
    }
    return v;
  });
}
