import { InsertPagesDto } from '../types/InsertPagesDto.js';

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
    const url = `${this.baseUrl}/storefront-api/pages`;
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (this.token) headers['authorization'] = `Bearer ${this.token}`;

    const backoff = [200, 500, 1000, 2000, 5000];
    let lastErr: unknown;

    for (let i = 0; i < backoff.length; i++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });

        if (res.status === 429) {
          const ra = res.headers.get('retry-after');
          const ms =
            ra && /^\d+$/.test(ra) ? parseInt(ra, 10) * 1000 : backoff[i];
          await new Promise((r) => setTimeout(r, ms));
          continue;
        }

        if (res.status >= 500)
          throw new Error(`Storefront API 5xx: ${res.status}`);
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Storefront API ${res.status}: ${text}`);
        }

        const body = (await res.json()) as {
          inserted: number;
          skipped: number;
        };
        return body;
      } catch (err) {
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
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('insertPages failed');
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/storefront-api`, {
        method: 'GET',
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
