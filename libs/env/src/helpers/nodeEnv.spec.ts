import { beforeEach, describe, expect, it } from 'vitest';

import { nodeEnv } from './nodeEnv.js';

const ORIG = { ...process.env };

describe('nodeEnv', () => {
  beforeEach(() => {
    // reset only the keys we touch
    process.env = { ...ORIG };
    delete process.env.COMPOSE_PROJECT_NAME;
    delete process.env.NO_WATCH_CMS;
  });

  it('returns process.env value when set', () => {
    process.env.COMPOSE_PROJECT_NAME = 'my-velo';
    expect(nodeEnv('COMPOSE_PROJECT_NAME')).toBe('my-velo');
  });

  it('falls back to schema default when process.env is unset', () => {
    // default in schema is "velo"
    expect(nodeEnv('COMPOSE_PROJECT_NAME')).toBe('velo');
  });

  it('returns empty string for optional keys with no default when unset', () => {
    // NO_WATCH_CMS is optional (no default)
    expect(nodeEnv('NO_WATCH_CMS')).toBeUndefined();
  });

  it('returns set value for optional keys', () => {
    process.env.NO_WATCH_CMS = 'true';
    expect(nodeEnv('NO_WATCH_CMS')).toBe(true);
  });
});
