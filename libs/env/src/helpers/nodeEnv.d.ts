import { EnvData } from '../lib/EnvData.js';
type ExtendedEnv = EnvData & {
    NODE_ENV: 'development' | 'production' | undefined;
    HOST: string | undefined;
    PORT: string | undefined;
};
/**
 * Typed Node-side env reader:
 * - Validates the environment once (throws ZodError on first bad value).
 * - If process.env has a value, coerce it based on the schema's default type for the key.
 * - If no default exists (optional), return undefined when unset; when set, best-effort parse
 *   booleans/numbers, otherwise return the raw string.
 * - If unset, return the schema default (already correctly typed).
 */
export declare function nodeEnv<K extends keyof ExtendedEnv>(key: K): ExtendedEnv[K];
export {};
//# sourceMappingURL=nodeEnv.d.ts.map