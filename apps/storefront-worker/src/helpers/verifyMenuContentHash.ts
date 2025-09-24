import { sha256Hex, stableStringify } from '@velo/helpers';

type MenuHashInputs = {
  slug: string;
  name: string;
  items: unknown[];
};

export async function verifyMenuContentHash(
  inputs: MenuHashInputs,
  expectedHex: string
): Promise<boolean> {
  const canonical = stableStringify({
    slug: inputs.slug,
    name: inputs.name,
    items: inputs.items,
  });
  const actual = await sha256Hex(canonical);
  return actual === expectedHex;
}