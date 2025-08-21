import axios from 'axios';
import { isIsoNum } from '../../helpers/isIsoNum';
import { setupBaseUrl } from '../../helpers/setupBasePath';

describe('tax-groups', () => {
  setupBaseUrl('http://pim-api.velo.localhost/pages/tax-groups');

  describe('create & read (happy path)', () => {
    const body = {
      shipping_zone: 'US',
      name: 'US Standard 7.25%',
      rate: 0.0725,
    };

    let createdId: number;

    it(`POST ${axios.defaults.baseURL}/ → 201`, async () => {
      const res = await axios.post('/', body);
      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          shipping_zone: 'US',
          name: body.name,
          rate: body.rate,
        })
      );
      expect(isIsoNum(res.data.rate)).toBe(true);
      createdId = res.data.id;
    });

    it(`GET ${axios.defaults.baseURL}/:id → 200 with the same group`, async () => {
      const res = await axios.get(`/${createdId}`);
      expect(res.status).toBe(200);
      expect(res.data.id).toBe(createdId);
      expect(res.data.shipping_zone).toBe('US');
      expect(res.data.name).toBe(body.name);
      expect(res.data.rate).toBeCloseTo(body.rate, 5);
    });

    it(`GET ${axios.defaults.baseURL}/ → 200 and includes the created group`, async () => {
      const res = await axios.get('/');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.some((g: any) => g.id === createdId)).toBe(true);
    });

    it(`PATCH ${axios.defaults.baseURL}/:id → 200 updates name + rate`, async () => {
      const patch = { name: 'US Standard 8%', rate: 0.08 };
      const res = await axios.patch(`/${createdId}`, patch);
      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: createdId,
          shipping_zone: 'US',
          name: patch.name,
          rate: patch.rate,
        })
      );
    });
  });

  describe('negative tests', () => {
    it.each([
      ['missing name', { shipping_zone: 'ES', rate: 0.21 }],
      ['missing shipping_zone', { name: 'ES Standard 21%', rate: 0.21 }],
      ['missing rate', { shipping_zone: 'ES', name: 'ES Standard 21%' }],
      [
        'invalid shipping_zone format',
        { shipping_zone: 'e1', name: 'X', rate: 0.1 },
      ],
      [
        'too long shipping_zone',
        { shipping_zone: 'EUROPE', name: 'X', rate: 0.1 },
      ],
      ['rate < 0', { shipping_zone: 'ES', name: 'X', rate: -0.01 }],
      ['rate > 1', { shipping_zone: 'ES', name: 'X', rate: 1.01 }],
      [
        'rate too many decimals',
        { shipping_zone: 'ES', name: 'X', rate: 0.12345 },
      ],
    ])(
      `POST ${axios.defaults.baseURL}/ → 400 when %s`,
      async (_label, badBody) => {
        await expect(axios.post('/', badBody as any)).rejects.toMatchObject({
          response: { status: 400 },
        });
      }
    );

    it(`POST ${axios.defaults.baseURL}/ → 400 when shipping_zone does not exist (FK)`, async () => {
      // @todo DO NOT RELY ON SAMPLE DATA IN TESTS
      await expect(
        axios.post('/', {
          shipping_zone: 'ZZ', // valid format, not in testdata
          name: 'Nowhere Standard 5%',
          rate: 0.05,
        })
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`GET ${axios.defaults.baseURL}/:id with non-integer → 400`, async () => {
      await expect(axios.get('/not-a-number')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`GET ${axios.defaults.baseURL}/:id not found → 404`, async () => {
      await expect(axios.get('/999999')).rejects.toMatchObject({
        response: { status: 404 },
      });
    });

    it(`PATCH ${axios.defaults.baseURL}/:id invalid rate → 400`, async () => {
      // Use a real one first
      const created = await axios.post('/', {
        shipping_zone: 'EU',
        name: 'EU Test 5%',
        rate: 0.05,
      });
      await expect(
        axios.patch(`/${created.data.id}`, { rate: 'abc' })
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`PATCH ${axios.defaults.baseURL}/:id with non-existent shipping_zone (FK) → 400`, async () => {
      const created = await axios.post('/', {
        shipping_zone: 'US',
        name: 'US Temp 6%',
        rate: 0.06,
      });
      await expect(
        axios.patch(`/${created.data.id}`, { shipping_zone: 'ZZ' })
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`PATCH ${axios.defaults.baseURL}/:id not found → 404`, async () => {
      await expect(
        axios.patch('/999999', { name: 'Ghost' })
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
