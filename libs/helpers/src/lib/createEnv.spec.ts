import { describe, expect, it } from 'vitest';

import { createEnv } from './createEnv.js';

function withEnv<T>(pairs: Record<string, string | undefined>, fn: () => T) {
  const prev: Record<string, string | undefined> = {};
  for (const k of Object.keys(pairs)) {
    prev[k] = process.env[k];
    const v = pairs[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return fn();
  } finally {
    for (const k of Object.keys(prev)) {
      const v = prev[k];
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

describe('createEnv (generic)', () => {
  it('required returns the value when present', () => {
    withEnv(
      { API_URL: 'http://example.test/api', DATA_DOMAIN: 'example.test' },
      () => {
        const env = createEnv<['API_URL', 'DATA_DOMAIN']>(import.meta.env);
        expect(env.required('API_URL')).toBe('http://example.test/api');
        expect(env.required('DATA_DOMAIN')).toBe('example.test');
      }
    );
  });

  it('required throws when missing', () => {
    withEnv({ API_URL: undefined }, () => {
      const env = createEnv<['API_URL']>(import.meta.env);
      expect(() => env.required('API_URL')).toThrowError(
        /Missing environment variable: API_URL/
      );
    });
  });

  it('optional returns undefined when missing', () => {
    withEnv({ TOKEN: undefined }, () => {
      const env = createEnv<['TOKEN']>(import.meta.env);
      expect(env.optional('TOKEN')).toBeUndefined();
    });
  });

  it('optional returns the value when present', () => {
    withEnv({ TOKEN: 'abc123' }, () => {
      const env = createEnv<['TOKEN']>(import.meta.env);
      expect(env.optional('TOKEN')).toBe('abc123');
    });
  });

  it('uses process.env by default', () => {
    withEnv({ TEST_ENV_DEFAULT: 'works' }, () => {
      const env = createEnv<['TEST_ENV_DEFAULT']>(import.meta.env);
      expect(env.required('TEST_ENV_DEFAULT')).toBe('works');
    });
  });

  it('is immutable (frozen API object)', () => {
    const env = createEnv<['X']>(import.meta.env);
    expect(Object.isFrozen(env)).toBe(true);

    const desc = Object.getOwnPropertyDescriptor(env, 'required');
    expect(desc?.writable).toBe(false);
    expect(desc?.configurable).toBe(false);
  });
});
