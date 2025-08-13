import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StorefrontApiClient } from './StorefrontApiClient.js';

const okJson = { inserted: 1, skipped: 0 };

function mockFetchOnce(res: Partial<Response> & { jsonBody?: unknown } = {}) {
  const jsonBody = res.jsonBody ?? okJson;
  return {
    ok: res.ok ?? true,
    status: res.status ?? 200,
    json: vi.fn(async () => jsonBody),
    text: vi.fn(async () => JSON.stringify(jsonBody)),
    headers: res.headers ?? new Headers(),
  } as unknown as Response;
}

describe('StorefrontApiClient', () => {
  const base = 'http://service:3000';
  const url = `${base}/storefront-api/pages`;
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('POSTs payload and returns inserted/skipped', async () => {
    fetchSpy.mockResolvedValueOnce(mockFetchOnce());

    const client = new StorefrontApiClient(base, 'token');
    const res = await client.insertPages({
      eventId: 'e',
      occurredAt: 't',
      rows: [],
    });

    expect(res).toEqual(okJson);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetchSpy.mock.calls[0]!;
    expect(calledUrl).toBe(url);
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>)['authorization']).toBe(
      'Bearer token'
    );
    expect((init.headers as Record<string, string>)['content-type']).toBe(
      'application/json'
    );
  });

  it('retries on 5xx and succeeds', async () => {
    vi.useFakeTimers();

    fetchSpy
      .mockResolvedValueOnce(mockFetchOnce({ ok: false, status: 500 }))
      .mockResolvedValueOnce(mockFetchOnce());

    const client = new StorefrontApiClient(base);
    const promise = client.insertPages({
      eventId: 'e',
      occurredAt: 't',
      rows: [],
    });

    // advance through backoff timers
    await vi.runAllTimersAsync();
    const res = await promise;
    expect(res).toEqual(okJson);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('honors 429 Retry-After header', async () => {
    vi.useFakeTimers();

    const headers = new Headers();
    headers.set('retry-after', '1'); // 1 second

    fetchSpy
      .mockResolvedValueOnce(mockFetchOnce({ ok: false, status: 429, headers }))
      .mockResolvedValueOnce(mockFetchOnce());

    const client = new StorefrontApiClient(base);
    const promise = client.insertPages({
      eventId: 'e',
      occurredAt: 't',
      rows: [],
    });

    // Fast-forward timers to let the retry happen
    await vi.advanceTimersByTimeAsync(1000);
    const res = await promise;

    expect(res).toEqual(okJson);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('throws on non-429 4xx', async () => {
    fetchSpy.mockResolvedValueOnce(
      mockFetchOnce({ ok: false, status: 400, jsonBody: { error: 'bad' } })
    );
    const client = new StorefrontApiClient(base);
    await expect(
      client.insertPages({ eventId: 'e', occurredAt: 't', rows: [] })
    ).rejects.toBeInstanceOf(Error);
  });

  it('healthCheck returns true on 200 and false on error', async () => {
    fetchSpy.mockResolvedValueOnce(mockFetchOnce()); // GET /storefront-api
    const client = new StorefrontApiClient(base);
    await expect(client.healthCheck()).resolves.toBe(true);

    fetchSpy.mockRejectedValueOnce(new Error('network'));
    await expect(client.healthCheck()).resolves.toBe(false);
  });
});
