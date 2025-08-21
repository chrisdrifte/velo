import { beforeAll, describe, expect, it } from 'vitest';

import axios from 'axios';
import { rootUrl } from '../../helpers/root';
import { setupBaseUrl } from '../../helpers/setupBasePath';

const genEan13 = (() => {
  let seq = 0;
  return () => String(Date.now() + (seq++ % 10));
})();
const iso = (s: string) => new Date(s).toISOString();

describe('sellables', () => {
  setupBaseUrl('http://pim-api.velo.localhost/pages/sellables');

  let PROD_ID: string;
  let PROD_EAN: string;
  const PROD_NAME = 'E2E Product — Sellables';
  let BUNDLE_ID: string;
  const BUNDLE_NAME = 'E2E Bundle — Sellables';

  beforeAll(async () => {
    PROD_EAN = genEan13();
    const p = await axios.post(`${rootUrl()}/pim-api/products`, {
      ean: PROD_EAN,
      name: PROD_NAME,
      data: {},
      taxGroupId: 1, // from seed data
    });
    expect(p.status).toBe(201);
    PROD_ID = p.data.id;

    const g = await axios.post(`${rootUrl()}/pim-api/product-groups`, {
      type: 'bundle',
      name: BUNDLE_NAME,
      data: {},
    });
    expect(g.status).toBe(201);
    BUNDLE_ID = g.data.id;
  });

  describe('listing & filtering', () => {
    it(`GET ${axios.defaults.baseURL}/ → 200 returns array with product & bundle we created`, async () => {
      const res = await axios.get('/');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);

      const ids = new Set(res.data.map((x: any) => x.id));
      expect(ids.has(PROD_ID)).toBe(true);
      expect(ids.has(BUNDLE_ID)).toBe(true);

      const prod = res.data.find((x: any) => x.id === PROD_ID);
      expect(prod.type).toBe('product');
      expect(prod.summary?.name).toBe(PROD_NAME);
      expect(prod.summary?.ean).toBe(PROD_EAN);

      const bundle = res.data.find((x: any) => x.id === BUNDLE_ID);
      expect(bundle.type).toBe('bundle');
      expect(bundle.summary?.name).toBe(BUNDLE_NAME);

      expect(bundle.summary?.ean ?? null).toBeNull();
    });

    it(`GET ${axios.defaults.baseURL}/?type=product → only products`, async () => {
      const res = await axios.get('/', {
        params: { type: 'product' },
      });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.every((x: any) => x.type === 'product')).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/?type=bundle → only bundles`, async () => {
      const res = await axios.get('/', { params: { type: 'bundle' } });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.every((x: any) => x.type === 'bundle')).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/?search=by name → finds our bundle`, async () => {
      const res = await axios.get('/', {
        params: { search: 'Bundle — Sellables' },
      });
      expect(res.status).toBe(200);
      const ids = new Set(res.data.map((x: any) => x.id));
      expect(ids.has(BUNDLE_ID)).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/?search=by EAN → finds our product`, async () => {
      const res = await axios.get('/', {
        params: { search: PROD_EAN.slice(0, 7) },
      });
      expect(res.status).toBe(200);
      const ids = new Set(res.data.map((x: any) => x.id));
      expect(ids.has(PROD_ID)).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/?search & limit/offset work without throwing`, async () => {
      const res1 = await axios.get('/', {
        params: { search: 'E2E', limit: 1, offset: 0 },
      });
      expect(res1.status).toBe(200);
      expect(Array.isArray(res1.data)).toBe(true);
      expect(res1.data.length).toBeGreaterThanOrEqual(0);

      const res2 = await axios.get('/', {
        params: { search: 'E2E', limit: 1, offset: 1 },
      });
      expect(res2.status).toBe(200);
      expect(Array.isArray(res2.data)).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/ with invalid query → 400`, async () => {
      await expect(
        axios.get('/', { params: { type: 'nope' } })
      ).rejects.toMatchObject({ response: { status: 400 } });

      await expect(
        axios.get('/', { params: { limit: -1 } })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });
  });

  describe('detail', () => {
    it(`GET ${axios.defaults.baseURL}/:id (product) → 200 summary has name & ean`, async () => {
      const res = await axios.get(`/${PROD_ID}`);
      expect(res.status).toBe(200);
      expect(res.data.id).toBe(PROD_ID);
      expect(res.data.type).toBe('product');
      expect(res.data.summary?.name).toBe(PROD_NAME);
      expect(res.data.summary?.ean).toBe(PROD_EAN);
    });

    it(`GET ${axios.defaults.baseURL}/:id (bundle) → 200 summary has name`, async () => {
      const res = await axios.get(`/${BUNDLE_ID}`);
      expect(res.status).toBe(200);
      expect(res.data.id).toBe(BUNDLE_ID);
      expect(res.data.type).toBe('bundle');
      expect(res.data.summary?.name).toBe(BUNDLE_NAME);

      expect(res.data.summary?.ean ?? null).toBeNull();
    });

    it(`GET ${axios.defaults.baseURL}/:id with invalid UUID → 400`, async () => {
      await expect(axios.get('/not-a-uuid')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`GET ${axios.defaults.baseURL}/:id (unknown) → 404`, async () => {
      await expect(
        axios.get('/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('prices', () => {
    const fixedTs = '2024-07-01T00:00:00Z';

    it(`POST ${axios.defaults.baseURL}/:id/prices → 201 and retrievable; normalizes zone & currency to uppercase`, async () => {
      const res = await axios.post(`/${PROD_ID}/prices`, {
        shipping_zone: 'EU',
        currency: 'EUR',
        price_type: 'rrp',
        price: 12345, // cents
        published_at: fixedTs,
      });
      expect(res.status).toBe(201);

      const list = await axios.get(`/${PROD_ID}/prices`, {
        params: { shipping_zone: 'EU', currency: 'EUR' },
      });
      expect(list.status).toBe(200);
      const row = list.data.find(
        (x: any) => iso(x.published_at) === iso(fixedTs)
      );
      expect(row).toBeTruthy();
      expect(row.currency).toBe('EUR');
      expect(row.shipping_zone).toBe('EU');
      expect(row.price_type).toBe('rrp');
      expect(row.price).toBe(12345);
    });

    it(`Duplicate POST with same (zone,currency,type,published_at) → 409`, async () => {
      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'EU',
          currency: 'EUR',
          price_type: 'rrp',
          price: 12345,
          published_at: fixedTs,
        })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it(`POST price with unknown zone → 400`, async () => {
      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'ZZ',
          currency: 'EUR',
          price_type: 'sale',
          price: 9999,
          published_at: '2024-07-02T00:00:00Z',
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`POST price with invalid currency/price/type → 400`, async () => {
      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'EU',
          currency: 'EU', // bad length
          price_type: 'rrp',
          price: 1000,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'EU',
          currency: 'EUR',
          price_type: 'nope', // invalid enum
          price: 1000,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'EU',
          currency: 'EUR',
          price_type: 'rrp',
          price: -1, // negative
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      await expect(
        axios.post(`/${PROD_ID}/prices`, {
          shipping_zone: 'EU',
          currency: 'EUR',
          price_type: 'rrp',
          price: 1000,
          published_at: 'not-a-date',
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`POST price on unknown sellable → 404`, async () => {
      await expect(
        axios.post(`/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/prices`, {
          shipping_zone: 'EU',
          currency: 'EUR',
          price_type: 'rrp',
          price: 1000,
        })
      ).rejects.toMatchObject({ response: { status: 404 } });
    });

    it(`GET ${axios.defaults.baseURL}/:id/prices with filters → 200`, async () => {
      const res = await axios.get(`/${PROD_ID}/prices`, {
        params: { shipping_zone: 'EU', currency: 'EUR', price_type: 'rrp' },
      });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/:id/prices with invalid query → 400`, async () => {
      await expect(
        axios.get(`/${PROD_ID}/prices`, {
          params: { currency: 'E', price_type: 'rrp' },
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      await expect(axios.get(`/not-a-uuid/prices`)).rejects.toMatchObject({
        response: { status: 400 },
      });
    });
  });

  describe('availability', () => {
    const ts1 = '2024-08-01T00:00:00Z';

    it(`POST ${axios.defaults.baseURL}/:id/availability (in_stock) → 201 & retrievable; enforces min<=max and quantity>=0`, async () => {
      const res = await axios.post(`/${PROD_ID}/availability`, {
        shipping_zone: 'EU',
        type: 'in_stock',
        quantity: 5,
        shipping_min: 1,
        shipping_max: 3,
        published_at: ts1,
      });
      expect(res.status).toBe(201);

      const list = await axios.get(`/${PROD_ID}/availability`, {
        params: { shipping_zone: 'EU' },
      });
      expect(list.status).toBe(200);
      const row = list.data.find((x: any) => iso(x.published_at) === iso(ts1));
      expect(row).toBeTruthy();
      expect(row.type).toBe('in_stock');
      expect(row.quantity).toBe(5);
      expect(row.shipping_min).toBe(1);
      expect(row.shipping_max).toBe(3);
    });

    it(`POST ${axios.defaults.baseURL}/:id/availability (not_available) → quantity must be 0`, async () => {
      // bad quantity for not_available
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'EU',
          type: 'not_available',
          quantity: 1,
          shipping_min: 0,
          shipping_max: 0,
          published_at: '2024-08-02T00:00:00Z',
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      // valid not_available
      const ok = await axios.post(`/${PROD_ID}/availability`, {
        shipping_zone: 'EU',
        type: 'not_available',
        quantity: 0,
        shipping_min: 0,
        shipping_max: 0,
        published_at: '2024-08-03T00:00:00Z',
      });
      expect(ok.status).toBe(201);
    });

    it(`POST availability invalid inputs → 400`, async () => {
      // min > max
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'EU',
          type: 'in_stock',
          quantity: 1,
          shipping_min: 5,
          shipping_max: 3,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      // negative quantity
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'EU',
          type: 'in_stock',
          quantity: -1,
          shipping_min: 0,
          shipping_max: 0,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      // invalid enum
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'EU',
          type: 'nope',
          quantity: 1,
          shipping_min: 0,
          shipping_max: 0,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      // bad date
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'EU',
          type: 'in_stock',
          quantity: 1,
          shipping_min: 0,
          shipping_max: 0,
          published_at: 'not-a-date',
        })
      ).rejects.toMatchObject({ response: { status: 400 } });

      // unknown zone
      await expect(
        axios.post(`/${PROD_ID}/availability`, {
          shipping_zone: 'ZZ',
          type: 'in_stock',
          quantity: 1,
          shipping_min: 0,
          shipping_max: 0,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`POST availability on unknown sellable → 404`, async () => {
      await expect(
        axios.post(`/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/availability`, {
          shipping_zone: 'EU',
          type: 'in_stock',
          quantity: 1,
          shipping_min: 0,
          shipping_max: 0,
        })
      ).rejects.toMatchObject({ response: { status: 404 } });
    });

    it(`GET ${axios.defaults.baseURL}/:id/availability with filters → 200`, async () => {
      const res = await axios.get(`/${PROD_ID}/availability`, {
        params: { shipping_zone: 'EU' },
      });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
    });

    it(`GET ${axios.defaults.baseURL}/:id/availability invalid query → 400`, async () => {
      await expect(axios.get(`/not-a-uuid/availability`)).rejects.toMatchObject(
        { response: { status: 400 } }
      );

      await expect(
        axios.get(`/${PROD_ID}/availability`, {
          params: { shipping_zone: 'Z' },
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });
  });
});
