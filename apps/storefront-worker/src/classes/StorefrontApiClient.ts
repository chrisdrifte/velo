import { InsertPagesDto } from '../types/InsertPagesDto.js';
import { InsertMenuDto } from '../helpers/mapEventToInsertMenus.js';

export class StorefrontApiClient {
  private readonly baseUrl: string;
  private readonly token?: string;

  constructor(baseUrl: string, token?: string) {
    if (!baseUrl) throw new Error('StorefrontApiClient requires baseUrl');
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.token = token;
  }

  async insertPages(
    payload: InsertPagesDto
  ): Promise<{ inserted: number; skipped: number }> {
    const url = `${this.baseUrl}/pages`;
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (this.token) headers['authorization'] = `Bearer ${this.token}`;

    const backoff = [200, 500, 1000, 2000, 5000];
    let lastErr: unknown;

    for (let i = 0; i < backoff.length; i++) {
      // 1) Do the fetch; only this is wrapped to catch network errors
      let res: Response;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
      } catch (err) {
        // Network error -> retry with backoff
        lastErr = err;
        const delay = backoff[i] + Math.floor(Math.random() * 100);
        console.warn(
          `[storefront-api] insertPages attempt ${i + 1}/${
            backoff.length
          } failed: ${
            (err as Error).message ?? String(err)
          }; retrying in ${delay}ms`
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      // 2) Handle rate limiting with Retry-After and continue loop
      if (res.status === 429) {
        const ra = res.headers.get('retry-after');
        const ms =
          ra && /^\d+$/.test(ra) ? parseInt(ra, 10) * 1000 : backoff[i];
        console.warn(
          `[storefront-api] insertPages attempt ${i + 1}/${
            backoff.length
          } hit 429; retrying in ${ms}ms`
        );
        await new Promise((r) => setTimeout(r, ms));
        continue;
      }

      // 3) Retry on 5xx
      if (res.status >= 500) {
        lastErr = new Error(`Storefront API 5xx: ${res.status}`);
        const delay = backoff[i] + Math.floor(Math.random() * 100);
        console.warn(
          `[storefront-api] insertPages attempt ${i + 1}/${
            backoff.length
          } failed: ${(lastErr as Error).message}; retrying in ${delay}ms`
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      // 4) Non-429 4xx -> DO NOT RETRY; throw immediately
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Storefront API ${res.status}: ${text}`);
      }

      // 5) Success
      const body = (await res.json()) as { inserted: number; skipped: number };
      return body;
    }

    // Exhausted retries on 5xx/network
    throw lastErr instanceof Error ? lastErr : new Error('insertPages failed');
  }

  async insertMenu(
    payload: InsertMenuDto
  ): Promise<{ inserted: number; skipped: number }> {
    const url = `${this.baseUrl}/menus`;
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (this.token) headers['authorization'] = `Bearer ${this.token}`;

    const backoff = [200, 500, 1000, 2000, 5000];
    let lastErr: unknown;

    for (let i = 0; i < backoff.length; i++) {
      // 1) Do the fetch; only this is wrapped to catch network errors
      let res: Response;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
      } catch (err) {
        // Network error -> retry with backoff
        lastErr = err;
        const delay = backoff[i] + Math.floor(Math.random() * 100);
        console.warn(
          `[storefront-api] insertMenu attempt ${i + 1}/${
            backoff.length
          } failed: ${
            (err as Error).message ?? String(err)
          }; retrying in ${delay}ms`
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      // 2) Handle rate limiting with Retry-After and continue loop
      if (res.status === 429) {
        const ra = res.headers.get('retry-after');
        const ms =
          ra && /^\d+$/.test(ra) ? parseInt(ra, 10) * 1000 : backoff[i];
        console.warn(
          `[storefront-api] insertMenu attempt ${i + 1}/${
            backoff.length
          } hit 429; retrying in ${ms}ms`
        );
        await new Promise((r) => setTimeout(r, ms));
        continue;
      }

      // 3) Retry on 5xx
      if (res.status >= 500) {
        lastErr = new Error(`Storefront API 5xx: ${res.status}`);
        const delay = backoff[i] + Math.floor(Math.random() * 100);
        console.warn(
          `[storefront-api] insertMenu attempt ${i + 1}/${
            backoff.length
          } failed: ${(lastErr as Error).message}; retrying in ${delay}ms`
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      // 4) Non-429 4xx -> DO NOT RETRY; throw immediately
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Storefront API ${res.status}: ${text}`);
      }

      // 5) Success
      const body = (await res.json()) as { inserted: number; skipped: number };
      return body;
    }

    // Exhausted retries on 5xx/network
    throw lastErr instanceof Error ? lastErr : new Error('insertMenu failed');
  }
}
