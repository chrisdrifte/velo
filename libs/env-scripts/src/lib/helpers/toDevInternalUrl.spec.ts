import { describe, expect, it } from 'vitest';

import { toDevInternalUrl } from './toDevInternalUrl.js';

describe('toDevInternalUrl', () => {
  it('appends -dev to the hostname for HTTP URLs (keeps port)', () => {
    expect(toDevInternalUrl('http://cms-api:3002')).toBe(
      'http://cms-api-dev:3002/'
    );
  });

  it('preserves path, query, and hash', () => {
    const input = 'http://cms-api:3002/api/v1?x=1#frag';
    const out = toDevInternalUrl(input);
    expect(out).toBe('http://cms-api-dev:3002/api/v1?x=1#frag');
  });

  it('works with non-HTTP schemes (e.g., amqp) and credentials', () => {
    const input = 'amqp://user:pass@rabbitmq:5672';
    const out = toDevInternalUrl(input);
    expect(out).toBe('amqp://user:pass@rabbitmq-dev:5672');
  });

  it('returns input unchanged when not a URL', () => {
    expect(toDevInternalUrl('redis')).toBe('redis');
    expect(toDevInternalUrl('not a url')).toBe('not a url');
  });

  it('handles URLs without an explicit port', () => {
    expect(toDevInternalUrl('http://cms-api')).toBe('http://cms-api-dev/');
  });
});
