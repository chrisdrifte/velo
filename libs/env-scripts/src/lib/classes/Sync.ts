import { EnvSchema } from '@velo/env';
import { config } from '../config/config.js';
import fs from 'node:fs/promises';
import { toDevInternalUrl } from '../helpers/toDevInternalUrl.js';
import { writeFile } from '../helpers/writeFile.js';
import { z } from 'zod';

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
    return new Map<string, string>();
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

/** Get ALL keys from the object schema (includes optionals). */
function getSchemaKeys(): string[] {
  // EnvSchema is a ZodObject; read its typed shape to enumerate keys
  const obj = EnvSchema as unknown as z.ZodObject<z.ZodRawShape>;
  const shape: z.ZodRawShape = obj.shape;
  return Object.keys(shape);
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
 * Render reusable GitHub workflow that maps each env key to the same-named
 * environment variable (vars.*). Exposes a single output "dotenv" containing
 * KEY=${'${{ vars.KEY }}'} lines. Accepts an `environment` input so callers
 * can choose which GitHub Environment to read vars from.
 */
function renderReusableWorkflow(schemaKeys: string[]): string {
  const printfLines = schemaKeys
    .map((k) => {
      const src = k.endsWith('_SECRET')
        ? `\${{ secrets.${k} }}`
        : `\${{ vars.${k} }}`;
      return `printf '%s\\n' "${k}=${src}" >> "$GITHUB_WORKSPACE/.env"`;
    })
    .join('\n          ');

  const secretChecks = schemaKeys
    .filter((k) => k.endsWith('_SECRET'))
    .map(
      (k) =>
        `[ -n "${
          '${{ secrets.' + k + ' }}'
        }" ] || echo "::warning ::Missing secret ${k} in environment \${{ inputs.environment }}"`
    )
    .join('\n          ');

  const varChecks = schemaKeys
    .filter((k) => !k.endsWith('_SECRET'))
    .map(
      (k) =>
        `[ -n "${
          '${{ vars.' + k + ' }}'
        }" ] || echo "::notice ::Variable ${k} is empty or unset in environment \${{ inputs.environment }}"`
    )
    .join('\n          ');

  return [
    `${config.generatedBanner}`,
    `name: _setup-env`,
    ``,
    `on:`,
    `  workflow_call:`,
    `    inputs:`,
    `      environment:`,
    `        description: "GitHub Environment name holding variables (e.g. test)"`,
    `        required: false`,
    `        type: string`,
    `        default: test`,
    `      mode:`,
    `        description: "production | dev (for your jobs to branch on, if needed)"`,
    `        required: false`,
    `        type: string`,
    `    outputs:`,
    `      artifact_name:`,
    `        description: "Name of the artifact that contains the .env file"`,
    `        value: \${{ jobs.generate.outputs.artifact_name }}`,
    ``,
    `jobs:`,
    `  generate:`,
    `    environment: \${{ inputs.environment }}`,
    `    runs-on: ubuntu-latest`,
    `    outputs:`,
    `      artifact_name: \${{ steps.name.outputs.artifact_name }}`,
    `    steps:`,
    `      - id: gen`,
    `        shell: bash`,
    `        run: |`,
    `          set -euo pipefail`,
    `          : > "$GITHUB_WORKSPACE/.env"`,
    `          ${printfLines}` || `          # (no keys to write)`,
    `          # Optional sanity checks (no secrets printed)`,
    secretChecks ? `          ${secretChecks}` : `          :`,
    varChecks ? `          ${varChecks}` : `          :`,
    `          # At least one KEY=value line must exist`,
    `          if ! grep -qE '^[A-Z0-9_]+=' "$GITHUB_WORKSPACE/.env"; then`,
    `            echo "::error ::Generated .env is empty — check your environment variables & secrets."`,
    `            exit 1`,
    `          fi`,
    ``,
    `      - id: name`,
    `        shell: bash`,
    `        run: |`,
    `          echo "artifact_name=dotenv-\${{ inputs.environment }}" >> "$GITHUB_OUTPUT"`,
    ``,
    `      - name: Upload .env`,
    `        uses: actions/upload-artifact@v4`,
    `        with:`,
    `          name: \${{ steps.name.outputs.artifact_name }}`,
    `          path: \${{ github.workspace }}/.env`,
    `          if-no-files-found: error`,
    `          retention-days: 1`,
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
  public async writeProdEnv(): Promise<void> {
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
  public async writeDevEnv(): Promise<void> {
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

  /** Generate libs/env-types/src/__generated__/process.d.ts (all strings; optionals marked with ?:). */
  public async writeProcessDts(): Promise<void> {
    const schemaKeys = getSchemaKeys();
    const defaults = await this.getSchemaDefaults();
    await fs.mkdir(config.paths.envTypesDir, { recursive: true });
    const dts = renderProcessDts(schemaKeys, defaults);
    await writeFile(config.paths.envTypesProcessDts, dts);
  }

  /** Generate .github/workflows/_setup-env.yml mapping each key to ${{ secrets.KEY }}. */
  public async writeReusableWorkflow(): Promise<void> {
    const schemaKeys = getSchemaKeys();
    await fs.mkdir(config.paths.ghWorkflowsDir, { recursive: true });
    const yml = renderReusableWorkflow(schemaKeys);
    await writeFile(config.paths.ghReusableSetupEnv, yml);
  }

  /** Generate a precomputed Vite define map for *_PUBLIC keys (dev + prod). */
  public async writeClientDefineTs() {
    const schemaKeys = getSchemaKeys();
    const publicKeys = schemaKeys.filter((k) => k.endsWith('_PUBLIC'));
    const defaults = await this.getSchemaDefaults();

    // read the env files we already (re)generated
    const prodEnv = await readEnvFile(config.paths.envProdLocal);
    const devEnv = await readEnvFile(config.paths.envDevLocal);

    const buildDefine = (
      envMap: Map<string, string>
    ): Record<string, string> => {
      const out: Record<string, string> = {};
      for (const key of publicKeys) {
        const val =
          envMap.get(key) ??
          toEnvString(defaults[key as keyof typeof defaults]);
        // Vite define expects string *literals*, so values must be JSON.stringify-ed
        out[`import.meta.env.VITE_${key}`] = JSON.stringify(val ?? '');
      }
      return out;
    };

    const prodDefine = buildDefine(prodEnv);
    const devDefine = buildDefine(devEnv);

    const ts = [
      `// ${config.generatedBanner}`,
      ` const prod = ${JSON.stringify(prodDefine, null, 2)} as const;`,
      ` const dev = ${JSON.stringify(devDefine, null, 2)} as const;`,
      `export const define = (mode: string) => mode === "production" ? prod : dev;`,
      ``,
    ].join('\n');

    await fs.mkdir(config.paths.envTypesDir, { recursive: true });
    await writeFile(config.paths.cmsEnv, ts);
    await writeFile(config.paths.pimEnv, ts);
    await writeFile(config.paths.storefrontEnv, ts);
  }

  /** Full sync. */
  public async run(): Promise<void> {
    await this.writeProdEnv();
    await this.writeDevEnv();
    await this.writeProcessDts();
    await this.writeReusableWorkflow();
    await this.writeClientDefineTs();
  }
}
