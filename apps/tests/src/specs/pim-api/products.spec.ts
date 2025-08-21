import axios from 'axios';
import { genEan13 } from '../../helpers/genEan13';
import { isIsoDatetime } from '../../helpers/isIsoDatetime';
import { isUuidV4 } from '../../helpers/isUuidV4';
import { setupBaseUrl } from '../../helpers/setupBasePath';

// @todo DO NOT RELY ON SAMPLE DATA IN TESTS
const TAX_GROUP_ID = 1; // in testdata
const NON_EXISTENT_TAX_GROUP_ID = 999_999; // not in testdata

describe('products', () => {
  setupBaseUrl('http://pim-api.velo.localhost/pages/products');

  describe('create & read (happy path)', () => {
    const ean = genEan13();
    const body = {
      ean,
      name: 'Veloci Comet 700c Carbon Road Bike — Size 54',
      data: {},
      taxGroupId: TAX_GROUP_ID,
    };

    let createdId: string;

    it(`POST ${axios.defaults.baseURL}/ → 201 with ViewProductDto`, async () => {
      const res = await axios.post('/', body);

      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          ean,
          name: body.name,
          data: expect.any(Object),
          taxGroupId: TAX_GROUP_ID,
          createdAt: expect.any(String),
          publishedAt: expect.any(String),
        })
      );
      expect(isUuidV4(res.data.id)).toBe(true);
      expect(isIsoDatetime(res.data.createdAt)).toBe(true);
      expect(isIsoDatetime(res.data.publishedAt)).toBe(true);
      if (res.data.updatedAt !== null)
        expect(isIsoDatetime(res.data.updatedAt)).toBe(true);

      createdId = res.data.id;
    });

    it(`GET ${axios.defaults.baseURL}/:id → 200 with the same product`, async () => {
      const res = await axios.get(`/${createdId}`);

      expect(res.status).toBe(200);
      expect(res.data.id).toBe(createdId);
      expect(res.data.ean).toBe(ean);
      expect(res.data.name).toBe(body.name);
      expect(res.data.taxGroupId).toBe(TAX_GROUP_ID);
      expect(res.data.data).toEqual(expect.any(Object));
    });

    it(`GET ${axios.defaults.baseURL}/ → 200 and includes a summary for the created product`, async () => {
      const res = await axios.get('/');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some(
          (p: any) =>
            p.id === createdId &&
            typeof p.name === 'string' &&
            (p.ean === body.ean || p.ean === null)
        )
      ).toBe(true);
    });

    it(`POST ${axios.defaults.baseURL}/ (duplicate EAN) → 409`, async () => {
      await expect(axios.post('/', body)).rejects.toMatchObject({
        response: { status: 409 },
      });
    });

    describe('negative tests', () => {
      it.each([
        ['missing name', { data: {}, taxGroupId: TAX_GROUP_ID }],
        ['missing taxGroupId', { name: 'Road Helmet', data: {} }],
        [
          'taxGroupId not an integer',
          { name: 'Bottle Cage', data: {}, taxGroupId: 'abc' },
        ],
        ['taxGroupId < 1', { name: 'Mini Pump', data: {}, taxGroupId: 0 }],
        [
          'data not an object (string)',
          {
            name: 'Saddle Bag',
            data: 'not-an-object',
            taxGroupId: TAX_GROUP_ID,
          },
        ],
        [
          'data not an object (array)',
          { name: 'Chain Lube', data: [], taxGroupId: TAX_GROUP_ID },
        ],
        [
          'EAN wrong length',
          {
            ean: '123',
            name: 'Floor Pump',
            data: {},
            taxGroupId: TAX_GROUP_ID,
          },
        ],
        [
          'EAN invalid characters',
          {
            ean: 'ABC1234567890',
            name: 'Torque Wrench',
            data: {},
            taxGroupId: TAX_GROUP_ID,
          },
        ],
        [
          'EAN spaces/dashes only (becomes empty after normalization)',
          {
            ean: '--- ---',
            name: 'Cycling Cap',
            data: {},
            taxGroupId: TAX_GROUP_ID,
          },
        ],
      ])(
        `POST ${axios.defaults.baseURL}/ → 400 when %s`,
        async (_label, badBody) => {
          await expect(axios.post('/', badBody as any)).rejects.toMatchObject({
            response: { status: 400 },
          });
        }
      );

      it(`POST ${axios.defaults.baseURL}/ with non-existent taxGroupId → 400 (FK)`, async () => {
        await expect(
          axios.post('/', {
            ean: genEan13(),
            name: 'Veloci Sprint Jersey',
            data: {},
            taxGroupId: NON_EXISTENT_TAX_GROUP_ID,
          })
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it(`GET ${axios.defaults.baseURL}/:id with invalid UUID → 400`, async () => {
        await expect(axios.get('/not-a-uuid')).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      // PATCH negatives against the created product
      it(`PATCH ${axios.defaults.baseURL}/:id with invalid EAN → 400`, async () => {
        await expect(
          axios.patch(`/${createdId}`, { ean: '123' })
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it(`PATCH ${axios.defaults.baseURL}/:id with taxGroupId < 1 → 400`, async () => {
        await expect(
          axios.patch(`/${createdId}`, { taxGroupId: 0 })
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it(`PATCH ${axios.defaults.baseURL}/:id with data not object → 400`, async () => {
        await expect(
          axios.patch(`/${createdId}`, { data: 'nope' })
        ).rejects.toMatchObject({
          response: { status: 400 },
        });
      });
    });
  });
});
