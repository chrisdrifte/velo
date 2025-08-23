import { Env } from '../lib/env.js';

export function nodeEnv(key: keyof Env): string | undefined {
  return process.env[key as string];
}
