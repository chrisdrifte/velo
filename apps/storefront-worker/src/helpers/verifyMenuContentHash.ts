import { sha256Hex, stableStringify } from '@velo/helpers';

type MenuHashInputs = {
  slug: string;
  language: string;
  name: string;
  items: unknown[];
};

export async function verifyMenuContentHash(
  inputs: MenuHashInputs,
  expectedHex: string
): Promise<boolean> {
  const canonical = stableStringify(inputs);
  const actual = await sha256Hex(canonical);
  return actual === expectedHex;
}