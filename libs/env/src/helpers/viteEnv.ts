import { Env } from '../lib/env.js';

export function viteEnv(
  key: keyof Env | { resolve: keyof Env }
): string | undefined {
  // Placeholder – will refine later
  if (typeof key === 'string') return process.env[key];
  return process.env[key.resolve];
}
