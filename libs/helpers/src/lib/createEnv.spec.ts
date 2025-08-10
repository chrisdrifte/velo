import { describe, expect, it } from 'vitest';

import { createEnv } from './createEnv.js';

describe('createEnv (generic)', () => {
  it('required returns the value when present', () => {
    const env = createEnv<['API_URL', 'DATA_DOMAIN']>({
      API_URL: 'http://example.test/api',
      DATA_DOMAIN: 'example.test',
    } as unknown as NodeJS.ProcessEnv);

    expect(env.required('API_URL')).toBe('http://example.test/api');
    expect(env.required('DATA_DOMAIN')).toBe('example.test');
  });

  it('required throws when missing', () => {
    const env = createEnv<['API_URL']>({} as unknown as NodeJS.ProcessEnv);
    expect(() => env.required('API_URL')).toThrowError(
      /Missing environment variable: API_URL/
    );
  });

  it('optional returns undefined when missing', () => {
    const env = createEnv<['TOKEN']>({} as unknown as NodeJS.ProcessEnv);
    expect(env.optional('TOKEN')).toBeUndefined();
  });

  it('optional returns the value when present', () => {
    const env = createEnv<['TOKEN']>({
      TOKEN: 'abc123',
    } as unknown as NodeJS.ProcessEnv);
    expect(env.optional('TOKEN')).toBe('abc123');
  });

  it('supports source injection (does not read real process.env)', () => {
    const env = createEnv<['FOO', 'BAR']>({
      FOO: 'xyz',
    } as unknown as NodeJS.ProcessEnv);
    expect(env.required('FOO')).toBe('xyz');
    expect(env.optional('BAR')).toBeUndefined();
  });

  it('uses process.env by default', () => {
    const KEY = 'TEST_ENV_DEFAULT';
    const prev = process.env[KEY];
    process.env[KEY] = 'works';

    try {
      const env = createEnv<[typeof KEY]>();
      expect(env.required(KEY)).toBe('works');
    } finally {
      if (prev === undefined) delete process.env[KEY];
      else process.env[KEY] = prev;
    }
  });

  it('is immutable (frozen API object)', () => {
    const env = createEnv<['X']>({ X: '1' } as unknown as NodeJS.ProcessEnv);
    expect(Object.isFrozen(env)).toBe(true);

    const desc = Object.getOwnPropertyDescriptor(env, 'required');
    expect(desc?.writable).toBe(false);
    expect(desc?.configurable).toBe(false);
  });
});
