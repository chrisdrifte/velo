import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { viteEnv } from './viteEnv.js';

const ENV_BACKUP = { ...process.env };
const WINDOW_BACKUP = (globalThis as any).window;
const TEST_ENV_BACKUP = (globalThis as any).__VITE_ENV__;

describe('viteEnv', () => {
  beforeEach(() => {
    process.env = { ...ENV_BACKUP };
    delete (globalThis as any).window; // default to SSR
    (globalThis as any).__VITE_ENV__ = {}; // clear test override
  });

  afterEach(() => {
    process.env = { ...ENV_BACKUP };
    (globalThis as any).window = WINDOW_BACKUP;
    (globalThis as any).__VITE_ENV__ = TEST_ENV_BACKUP;
  });

  describe('SSR (Node)', () => {
    it('direct key: returns process.env or default', () => {
      // default exists in schema
      expect(viteEnv('RABBITMQ_URL_SECRET')).toMatch(/^amqp:/);

      process.env.RABBITMQ_URL_SECRET = 'amqp://custom:5672';
      expect(viteEnv('RABBITMQ_URL_SECRET')).toBe('amqp://custom:5672');
    });

    it('resolve: returns *_INTERNAL', () => {
      // default exists in schema
      expect(viteEnv({ resolve: 'CMS_URL' })).toMatch(/^http:\/\/cms:/);

      process.env.CMS_URL_INTERNAL = 'http://foo-internal:1234';
      expect(viteEnv({ resolve: 'CMS_URL' })).toBe('http://foo-internal:1234');
    });
  });

  describe('CSR (Browser)', () => {
    beforeEach(() => {
      (globalThis as any).window = {}; // pretend we’re in a browser
    });

    it('direct key: reads VITE_* from test override', () => {
      (globalThis as any).__VITE_ENV__ = {
        VITE_RABBITMQ_URL_SECRET: 'amqp://vite:5672',
      };
      expect(viteEnv('RABBITMQ_URL_SECRET')).toBe('amqp://vite:5672');
    });

    it('resolve: returns VITE_*_PUBLIC from test override', () => {
      (globalThis as any).__VITE_ENV__ = {
        VITE_CMS_URL_PUBLIC: 'http://public.example/',
      };
      expect(viteEnv({ resolve: 'CMS_URL' })).toBe('http://public.example/');
    });

    it('resolve: returns empty string when VITE_* is not defined', () => {
      (globalThis as any).__VITE_ENV__ = {};
      expect(viteEnv({ resolve: 'CMS_URL' })).toBe('');
    });
  });
});
