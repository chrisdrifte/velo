import { beforeEach, describe, expect, it } from 'vitest';

import { defineClientEnv } from './defineClientEnv.js';

const ENV_BACKUP = { ...process.env };

describe('defineClientEnv', () => {
  beforeEach(() => {
    process.env = { ...ENV_BACKUP };
    delete process.env.CMS_URL_PUBLIC;
  });

  it('includes every *_PUBLIC key as an import.meta.env define', () => {
    const defs = defineClientEnv('VITE_');
    // at least these public keys should exist
    expect(Object.keys(defs)).toContain('import.meta.env.VITE_CMS_URL_PUBLIC');
    expect(Object.keys(defs)).toContain('import.meta.env.VITE_DOCS_URL_PUBLIC');
  });

  it('uses process.env value when set', () => {
    process.env.CMS_URL_PUBLIC = 'http://override.example/';
    const defs = defineClientEnv('VITE_');
    expect(defs['import.meta.env.VITE_CMS_URL_PUBLIC']).toBe(
      JSON.stringify('http://override.example/')
    );
  });

  it('falls back to schema default when process.env is unset', () => {
    const defs = defineClientEnv('VITE_');
    // default in schema is "http://cms.velo.localhost/"
    expect(defs['import.meta.env.VITE_CMS_URL_PUBLIC']).toBe(
      JSON.stringify('http://cms.velo.localhost/')
    );
  });

  it('does not include non-public keys', () => {
    const defs = defineClientEnv('VITE_');
    expect(defs).not.toHaveProperty('import.meta.env.VITE_RABBITMQ_URL');
  });
});
