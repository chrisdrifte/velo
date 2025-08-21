import axios from 'axios';
import { genZone } from '../../helpers/genZone';
import { setupBaseUrl } from '../../helpers/setupBasePath';

describe('shipping-zones', () => {
  setupBaseUrl('http://pim-api.velo.localhost/pages/shipping-zones');

  describe('create & read (happy path)', () => {
    const code = genZone(); // e.g., 'QXZ'
    const body = {
      shipping_zone: code.toLowerCase(), // exercise normalization
      name: 'United Kingdom',
    };

    let createdCode = code;

    it(`POST ${axios.defaults.baseURL}/ → 201 and normalizes code to uppercase`, async () => {
      const res = await axios.post('/', body);

      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          shipping_zone: code, // uppercase
          name: body.name,
        })
      );

      createdCode = res.data.shipping_zone;
    });

    it(`GET ${axios.defaults.baseURL}/:code → 200 with the same zone`, async () => {
      const res = await axios.get(`/${createdCode}`);
      expect(res.status).toBe(200);
      expect(res.data.shipping_zone).toBe(createdCode);
      expect(res.data.name).toBe(body.name);
    });

    it(`GET ${axios.defaults.baseURL}/ → 200 and includes the created zone`, async () => {
      const res = await axios.get('/');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some(
          (z: any) =>
            z.shipping_zone === createdCode && typeof z.name === 'string'
        )
      ).toBe(true);
    });

    it(`PATCH ${axios.defaults.baseURL}/:code → 200 updates name`, async () => {
      const res = await axios.patch(`/${createdCode}`, {
        name: 'United Kingdom (UK)',
      });
      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          shipping_zone: createdCode,
          name: 'United Kingdom (UK)',
        })
      );
    });

    it(`POST ${axios.defaults.baseURL}/ (duplicate code) → 409`, async () => {
      await expect(
        axios.post('/', {
          shipping_zone: createdCode,
          name: 'Duplicate',
        })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });
  });

  describe('negative tests', () => {
    it.each([
      ['missing name', { shipping_zone: 'CA' }],
      ['code too short', { shipping_zone: 'C', name: 'Canada' }],
      ['code too long', { shipping_zone: 'NORTHX', name: 'Northland' }],
      ['invalid characters (digit)', { shipping_zone: 'E1', name: 'Bad' }],
      ['blank code', { shipping_zone: '   ', name: 'Blank' }],
    ])(
      `POST ${axios.defaults.baseURL}/ → 400 when %s`,
      async (_label, badBody) => {
        await expect(axios.post('/', badBody as any)).rejects.toMatchObject({
          response: { status: 400 },
        });
      }
    );

    it(`GET ${axios.defaults.baseURL}/:code with invalid format → 400`, async () => {
      await expect(axios.get('/x')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`GET ${axios.defaults.baseURL}/:code (not found) → 404`, async () => {
      await expect(axios.get('/ZZZ')).rejects.toMatchObject({
        response: { status: 404 },
      });
    });

    it(`PATCH ${axios.defaults.baseURL}/:code with invalid body → 400`, async () => {
      await expect(
        axios.patch('/ES', { name: 123 } as any)
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`PATCH ${axios.defaults.baseURL}/:code (not found) → 404`, async () => {
      await expect(
        axios.patch('/ZZZ', { name: 'Ghost Zone' })
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
