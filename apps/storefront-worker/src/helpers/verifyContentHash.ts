import { sha256Hex, stableStringify } from '@velo/helpers';

type HashInputs = {
  name: string;
  data: Record<string, unknown>;
  routes: unknown[];
};

type MenuHashInputs = {
  slug: string;
  name: string;
  language: string;
  items: unknown[];
};

export async function verifyPageContentHash(
  inputs: HashInputs,
  expectedHex: string
): Promise<boolean> {
  const canonical = stableStringify({
    name: inputs.name,
    data: inputs.data,
    routes: inputs.routes,
  });
  const actual = await sha256Hex(canonical);
  return actual === expectedHex;
}

export async function verifyMenuContentHash(
  inputs: MenuHashInputs,
  expectedHex: string
): Promise<boolean> {
  const canonical = stableStringify({
    slug: inputs.slug,
    name: inputs.name,
    language: inputs.language,
    items: inputs.items,
  });
  const actual = await sha256Hex(canonical);
  return actual === expectedHex;
}
