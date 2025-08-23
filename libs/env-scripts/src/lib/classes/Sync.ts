import { EnvSchema } from '@velo/env';
import { config } from '../config/config.js';
import fs from 'node:fs/promises';
import { toDevInternalUrl } from '../helpers/toDevInternalUrl.js';
import { writeFile } from '../helpers/writeFile.js';

/**
 * Convert any schema value to its .env string representation.
 * - undefined → '' (empty, so preservation rules can keep existing)
 * - boolean/number → String(value)
 * - string → as-is
 */
function toEnvString(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'boolean' || typeof value === 'number')
    return String(value);
  return String(value);
}

/**
 * Parse a .env file into a Map. Very lenient:
 * - ignores blank lines and lines starting with '#'
 * - handles KEY=VALUE (keeps everything after first '=' as the value)
 */
async function readEnvFile(filePath: string): Promise<Map<string, string>> {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    const map = new Map<string, string>();
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const idx = line.indexOf('=');
      if (idx <= 0) continue;
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1);
      map.set(key, value);
    }
    return map;
  } catch {
    return new Map();
  }
}

/**
 * Render an .env file content with a stable key order.
 * Applies preservation rule:
 * - If new value would be empty (''), but existing has a non-empty value, keep existing.
 *   Otherwise overwrite with new value.
 */
function renderEnv(
  keysInOrder: string[],
  computed: Record<string, string>,
  existing: Map<string, string>
): string {
  const lines: string[] = [
    '# This file was automatically generated, but you can supply empty values yourself',
    '# To update default values, edit libs/env/src/env.ts',
  ];
  for (const key of keysInOrder) {
    const newVal = computed[key] ?? '';
    const oldVal = existing.get(key);
    const finalVal = newVal === '' && oldVal && oldVal !== '' ? oldVal : newVal;
    lines.push(`${key}=${finalVal}`);
  }
  lines.push(''); // trailing newline
  return lines.join('\n');
}

/** Get ALL schema keys, including optionals, across Zod v4/v3 shapes. */
function getSchemaKeys(): string[] {
  try {
    // Prefer Zod's keyof() enumeration
    const k: any = (EnvSchema as any).keyof?.();
    const opts: string[] =
      k?.options ?? k?._def?.values ?? k?._def?.options ?? [];
    if (Array.isArray(opts) && opts.length) return opts;
  } catch {
    // do nothing
  }
  // Fallback to shape() access
  const shape: any =
    (EnvSchema as any).shape ?? (EnvSchema as any)._def?.shape?.();
  if (shape) return Object.keys(shape);
  // Last resort: whatever parse({}) returns
  return Object.keys(EnvSchema.parse({}) as Record<string, unknown>);
}

/**
 * Generate process.env d.ts content.
 * Optional keys (those that don't appear in defaults) get `?: string`, others `: string`.
 */
function renderProcessDts(
  schemaKeys: string[],
  defaults: Record<string, unknown>
): string {
  const lines: string[] = [
    `// ${config.generatedBanner}`,
    `declare namespace NodeJS {`,
    `  interface ProcessEnv {`,
  ];
  for (const key of schemaKeys) {
    const optional = !(key in defaults);
    const prop = optional ? `${key}?: string;` : `${key}: string;`;
    lines.push(`    ${prop}`);
  }
  lines.push(`  }`);
  lines.push(`}`);
  lines.push(`export {};`);
  lines.push(''); // trailing newline
  return lines.join('\n');
}

/**
 * Render reusable GitHub workflow that maps each env key to the same-named secret.
 * Exposes a single output "dotenv" containing KEY=${'${{ secrets.KEY }}'} lines.
 */
function renderReusableWorkflow(schemaKeys: string[]): string {
  const secretLines = schemaKeys
    .map((k) => `          ${k}=\${{ secrets.${k} }}`)
    .join('\n');
  return [
    `${config.generatedBanner}`,
    `name: _setup-env`,
    ``,
    `on:`,
    `  workflow_call:`,
    `    inputs:`,
    `      mode:`,
    `        description: "production | dev (for your jobs to branch on, if needed)"`,
    `        required: false`,
    `        type: string`,
    `    outputs:`,
    `      dotenv:`,
    `        description: "KEY=... lines you can write into an .env file"`,
    `        value: \${{ jobs.generate.outputs.dotenv }}`,
    ``,
    `jobs:`,
    `  generate:`,
    `    runs-on: ubuntu-latest`,
    `    outputs:`,
    `      dotenv: \${{ steps.gen.outputs.dotenv }}`,
    `    steps:`,
    `      - id: gen`,
    `        shell: bash`,
    `        run: |`,
    `          {`,
    `            echo "dotenv<<__ENV__"`,
    secretLines || `          # (no keys)`,
    `            echo "__ENV__"`,
    `          } >> "$GITHUB_OUTPUT"`,
    ``,
  ].join('\n');
}

export class Sync {
  /** Read schema defaults once; used for all generators. */
  private async getSchemaDefaults(): Promise<Record<string, unknown>> {
    // EnvSchema.parse({}) applies all defaults/coercions but omits optionals without defaults
    return EnvSchema.parse({}) as Record<string, unknown>;
  }

  /** Write .env.production.local from defaults + empty for optionals (so we can preserve existing). */
  public async writeProdEnv() {
    const schemaKeys = getSchemaKeys();
    const defaults = await this.getSchemaDefaults();
    const computed: Record<string, string> = {};
    for (const key of schemaKeys) {
      computed[key] = toEnvString(defaults[key as keyof typeof defaults]);
    }
    const existing = await readEnvFile(config.paths.envProdLocal);
    const content = renderEnv(schemaKeys, computed, existing);
    await writeFile(config.paths.envProdLocal, content);
  }

  /** Write .env.dev.local from defaults + dev transform for *_INTERNAL + empty for optionals. */
  public async writeDevEnv() {
    const schemaKeys = getSchemaKeys();
    const defaults = await this.getSchemaDefaults();
    const computed: Record<string, string> = {};
    for (const key of schemaKeys) {
      let value = defaults[key as keyof typeof defaults];
      if (key.endsWith('_INTERNAL') && typeof value === 'string') {
        value = toDevInternalUrl(value);
      }
      computed[key] = toEnvString(value);
    }
    const existing = await readEnvFile(config.paths.envDevLocal);
    const content = renderEnv(schemaKeys, computed, existing);
    await writeFile(config.paths.envDevLocal, content);
  }

  /** Generate libs/env-types/src/process.d.ts (all strings; optionals marked with ?:). */
  public async writeProcessDts() {
    const schemaKeys = getSchemaKeys();
    const defaults = await this.getSchemaDefaults();
    await fs.mkdir(config.paths.envTypesDir, { recursive: true });
    const dts = renderProcessDts(schemaKeys, defaults);
    await writeFile(config.paths.envTypesProcessDts, dts);
  }

  /** Generate .github/workflows/_setup-env.yml mapping each key to ${{ secrets.KEY }}. */
  public async writeReusableWorkflow() {
    const schemaKeys = getSchemaKeys();
    await fs.mkdir(config.paths.ghWorkflowsDir, { recursive: true });
    const yml = renderReusableWorkflow(schemaKeys);
    await writeFile(config.paths.ghReusableSetupEnv, yml);
  }

  /** Full sync. */
  public async run() {
    await this.writeProdEnv();
    await this.writeDevEnv();
    await this.writeProcessDts();
    await this.writeReusableWorkflow();
  }
}
