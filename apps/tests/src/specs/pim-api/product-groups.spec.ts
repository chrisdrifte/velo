import axios from 'axios';
import { isIsoDatetime } from '../../helpers/isIsoDatetime';
import { isUuidV4 } from '../../helpers/isUuidV4';
import { setupBaseUrl } from '../../helpers/setupBasePath';

const P1 = '11111111-1111-4111-8111-111111111111';
const P2 = '22222222-2222-4222-8222-222222222222';
const P3 = '33333333-3333-4333-8333-333333333333';

describe('product-groups', () => {
  setupBaseUrl('http://pim-api.velo.localhost/pages/product-groups');

  // Ensure a clean slate: P1 must not already belong to any VARIANT group
  beforeAll(async () => {
    try {
      const list = await axios.get('/');
      const groups: any[] = Array.isArray(list.data) ? list.data : [];
      const variants = groups.filter((g) => g.type === 'variant');
      for (const g of variants) {
        try {
          const items = await axios.get(`/${g.id}/items`);
          const exists = (items.data as any[]).some((p) => p.id === P1);
          if (exists) {
            await axios.delete(`/${g.id}/items/${P1}`);
          }
        } catch {
          // ignore per-group errors in cleanup
        }
      }
    } catch {
      // ignore if listing not available yet; tests will surface real issues
    }
  });

  describe('variant groups (happy path + uniqueness)', () => {
    let g1: string;
    let g2: string;

    it(`POST ${axios.defaults.baseURL}/ (variant) → 201`, async () => {
      const res = await axios.post('/', {
        type: 'variant',
        name: 'Comet Jersey Sizes',
        data: {},
      });

      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          type: 'variant',
          name: 'Comet Jersey Sizes',
          data: expect.any(Object),
          createdAt: expect.any(String),
          publishedAt: expect.any(String),
        })
      );
      expect(isUuidV4(res.data.id)).toBe(true);
      expect(isIsoDatetime(res.data.createdAt)).toBe(true);
      expect(isIsoDatetime(res.data.publishedAt)).toBe(true);
      g1 = res.data.id;
    });

    it(`GET ${axios.defaults.baseURL}/:id → 200 with same group`, async () => {
      const res = await axios.get(`/${g1}`);
      expect(res.status).toBe(200);
      expect(res.data.id).toBe(g1);
      expect(res.data.type).toBe('variant');
      expect(res.data.name).toBe('Comet Jersey Sizes');
      expect(res.data.data).toEqual(expect.any(Object));
    });

    it(`POST ${axios.defaults.baseURL}/:id/items add P1 → {added:true}`, async () => {
      const res = await axios.post(`/${g1}/items`, {
        productId: P1,
      });
      expect(res.status).toBe(201);
      expect(res.data).toEqual({ added: true });
    });

    it(`GET ${axios.defaults.baseURL}/:id/items includes P1`, async () => {
      const res = await axios.get(`/${g1}/items`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some((p: any) => p.id === P1 && typeof p.name === 'string')
      ).toBe(true);
    });

    it(`Create a second variant group`, async () => {
      const res = await axios.post('/', {
        type: 'variant',
        name: 'Backup Variant Group',
        data: {},
      });
      expect(res.status).toBe(201);
      g2 = res.data.id;
    });

    it(`Adding the same product (P1) to different variant group → 409`, async () => {
      await expect(
        axios.post(`/${g2}/items`, { productId: P1 })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it(`Removing P1 from first group then adding to second → works`, async () => {
      const del = await axios.delete(`/${g1}/items/${P1}`);
      expect(del.status).toBe(200);
      expect(del.data).toEqual({ removed: true });

      const add = await axios.post(`/${g2}/items`, {
        productId: P1,
      });
      expect(add.status).toBe(201);
      expect(add.data).toEqual({ added: true });
    });

    it(`PATCH ${axios.defaults.baseURL}/:id → 200 update name`, async () => {
      const res = await axios.patch(`/${g2}`, {
        name: 'Backup Variants (renamed)',
      });
      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: g2,
          type: 'variant',
          name: 'Backup Variants (renamed)',
        })
      );
    });
  });

  describe('bundle groups (happy path + overlap allowed)', () => {
    let bundleId: string;

    it(`POST ${axios.defaults.baseURL}/ (bundle) → 201`, async () => {
      const res = await axios.post('/', {
        type: 'bundle',
        name: 'Helmet + Gloves Bundle',
        data: {},
      });
      expect(res.status).toBe(201);
      expect(res.data.type).toBe('bundle');
      bundleId = res.data.id;
    });

    it(`Add P1 and P2 to bundle → both added`, async () => {
      const r1 = await axios.post(`/${bundleId}/items`, {
        productId: P1,
      });
      expect(r1.status).toBe(201);
      expect(r1.data).toEqual({ added: true });

      const r2 = await axios.post(`/${bundleId}/items`, {
        productId: P2,
      });
      expect(r2.status).toBe(201);
      expect(r2.data).toEqual({ added: true });
    });

    it(`GET ${axios.defaults.baseURL}/:id/items includes both`, async () => {
      const res = await axios.get(`/${bundleId}/items`);
      expect(res.status).toBe(200);
      const ids = new Set(res.data.map((x: any) => x.id));
      expect(ids.has(P1)).toBe(true);
      expect(ids.has(P2)).toBe(true);
    });

    it(`Removing P3 that is not in bundle → {removed:false} (idempotent)`, async () => {
      const res = await axios.delete(`/${bundleId}/items/${P3}`);
      expect(res.status).toBe(200);
      expect(res.data).toEqual({ removed: false });
    });
  });

  describe('listing & basic validations', () => {
    it(`GET ${axios.defaults.baseURL}/ → 200 and contains groups`, async () => {
      const res = await axios.get('/');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.length).toBeGreaterThan(0);
      expect(res.data[0]).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          type: expect.stringMatching(/^(variant|bundle)$/),
          name: expect.any(String),
        })
      );
    });

    it(`GET ${axios.defaults.baseURL}/:id with invalid UUID → 400`, async () => {
      await expect(axios.get('/not-a-uuid')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`POST ${axios.defaults.baseURL}/ invalid body → 400`, async () => {
      await expect(
        axios.post('/', {
          type: 'nope',
          name: 123,
          data: 'x',
        } as any)
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`POST ${axios.defaults.baseURL}/:id/items with unknown product → 404`, async () => {
      // create a group first
      const created = await axios.post('/', {
        type: 'bundle',
        name: 'Temp',
        data: {},
      });
      const gid = created.data.id;

      await expect(
        axios.post(`/${gid}/items`, {
          productId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        })
      ).rejects.toMatchObject({ response: { status: 404 } });
    });

    it(`POST ${axios.defaults.baseURL}/:id/items with invalid UUID → 400`, async () => {
      const created = await axios.post('/', {
        type: 'bundle',
        name: 'Temp 2',
        data: {},
      });
      const gid = created.data.id;

      await expect(
        axios.post(`/${gid}/items`, { productId: 'nope' } as any)
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`GET ${axios.defaults.baseURL}/:id/items for unknown group → 404`, async () => {
      await expect(
        axios.get('/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/items')
      ).rejects.toMatchObject({ response: { status: 404 } });
    });
  });
});
