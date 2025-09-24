type HashInputs = {
  name: string;
  data: Record<string, unknown>;
  routes: unknown[];
};

export async function verifyContentHash(
  inputs: HashInputs,
  expectedHex: string
): Promise<boolean> {
  const { sha256Hex, stableStringify } = await import('@velo/helpers');
  const canonical = stableStringify({
    name: inputs.name,
    data: inputs.data,
    routes: inputs.routes,
  });
  const actual = await sha256Hex(canonical);
  return actual === expectedHex;
}
