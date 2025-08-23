import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ZodError } from 'zod';

const ENV_BACKUP = { ...process.env };
const WINDOW_BACKUP = (globalThis as any).window;
const TEST_ENV_BACKUP = (globalThis as any).__VITE_ENV__;

/**
 * Helper: dynamic import AFTER setting env/window to ensure
 * the "validate once" flags are re-initialized per test.
 */
async function importHelpers() {
  const { nodeEnv } = await import('./nodeEnv.js');
  const { viteEnv } = await import('./viteEnv.js');
  return { nodeEnv, viteEnv };
}

describe('ensureEnv (black-box via public helpers)', () => {
  beforeEach(() => {
    process.env = { ...ENV_BACKUP };
    delete (globalThis as any).window;
    (globalThis as any).__VITE_ENV__ = {};
  });

  afterEach(() => {
    process.env = { ...ENV_BACKUP };
    (globalThis as any).window = WINDOW_BACKUP;
    (globalThis as any).__VITE_ENV__ = TEST_ENV_BACKUP;
    vi.resetModules();
  });

  describe('Node / SSR validation (triggered by nodeEnv)', () => {
    it('throws when a provided value violates the schema (invalid URL)', async () => {
      // Break a URL-validated key
      process.env.CMS_URL_INTERNAL = 'not-a-url';

      vi.resetModules();
      const { nodeEnv } = await importHelpers();

      expect(() => nodeEnv('CMS_URL_INTERNAL')).toThrow(ZodError);
    });

    it('passes and returns typed defaults/values when schema satisfied', async () => {
      // Valid override
      process.env.CMS_URL_INTERNAL = 'http://cms:3001';
      // No override -> should use default number (5432) and be typed as number
      delete process.env.POSTGRES_PORT;

      vi.resetModules();
      const { nodeEnv } = await importHelpers();

      expect(nodeEnv('CMS_URL_INTERNAL')).toBe('http://cms:3001');
      const port = nodeEnv('POSTGRES_PORT');
      expect(typeof port).toBe('number');
      expect(port).toBeGreaterThan(0);
    });
  });

  describe('Client / CSR validation (triggered by viteEnv)', () => {
    beforeEach(() => {
      // Pretend we are in a browser
      (globalThis as any).window = {};
    });

    it('throws when a public value violates the schema (invalid URL)', async () => {
      // Simulate Vite public env with an invalid URL
      (globalThis as any).__VITE_ENV__ = {
        VITE_CMS_URL_PUBLIC: 'totally-not-a-url',
      };

      vi.resetModules();
      const { viteEnv } = await importHelpers();

      expect(() => viteEnv({ resolve: 'CMS_URL' })).toThrow(ZodError);
    });

    it('passes and returns public value when valid', async () => {
      (globalThis as any).__VITE_ENV__ = {
        VITE_CMS_URL_PUBLIC: 'http://cms.velo.localhost/',
      };

      vi.resetModules();
      const { viteEnv } = await importHelpers();

      expect(viteEnv({ resolve: 'CMS_URL' })).toBe(
        'http://cms.velo.localhost/'
      );
    });
  });
});
