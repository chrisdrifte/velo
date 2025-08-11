// test/shipping-zones.e2e-spec.ts
import axios from 'axios';

const randZone = () => {
  // 3 uppercase letters; avoids common seeds like ES/EU/US by randomness
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const r = () => A[Math.floor(Math.random() * 26)];
  return `${r()}${r()}${r()}`;
};

describe('shipping-zones', () => {
  describe('create & read (happy path)', () => {
    const code = randZone(); // e.g., 'QXZ'
    const body = {
      shipping_zone: code.toLowerCase(), // exercise normalization
      name: 'United Kingdom',
    };

    let createdCode = code;

    it('POST /shipping-zones → 201 and normalizes code to uppercase', async () => {
      const res = await axios.post('/shipping-zones', body);

      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          shipping_zone: code, // uppercase
          name: body.name,
        })
      );

      createdCode = res.data.shipping_zone;
    });

    it('GET /shipping-zones/:code → 200 with the same zone', async () => {
      const res = await axios.get(`/shipping-zones/${createdCode}`);
      expect(res.status).toBe(200);
      expect(res.data.shipping_zone).toBe(createdCode);
      expect(res.data.name).toBe(body.name);
    });

    it('GET /shipping-zones → 200 and includes the created zone', async () => {
      const res = await axios.get('/shipping-zones');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some(
          (z: any) =>
            z.shipping_zone === createdCode && typeof z.name === 'string'
        )
      ).toBe(true);
    });

    it('PATCH /shipping-zones/:code → 200 updates name', async () => {
      const res = await axios.patch(`/shipping-zones/${createdCode}`, {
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

    it('POST /shipping-zones (duplicate code) → 409', async () => {
      await expect(
        axios.post('/shipping-zones', {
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
    ])('POST /shipping-zones → 400 when %s', async (_label, badBody) => {
      await expect(
        axios.post('/shipping-zones', badBody as any)
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it('GET /shipping-zones/:code with invalid format → 400', async () => {
      await expect(axios.get('/shipping-zones/x')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it('GET /shipping-zones/:code (not found) → 404', async () => {
      await expect(axios.get('/shipping-zones/ZZZ')).rejects.toMatchObject({
        response: { status: 404 },
      });
    });

    it('PATCH /shipping-zones/:code with invalid body → 400', async () => {
      await expect(
        axios.patch('/shipping-zones/ES', { name: 123 } as any)
      ).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it('PATCH /shipping-zones/:code (not found) → 404', async () => {
      await expect(
        axios.patch('/shipping-zones/ZZZ', { name: 'Ghost Zone' })
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
