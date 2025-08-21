import axios from 'axios';
import { isUuidV4 } from '../../helpers/isUuidV4';
import { setupBaseUrl } from '../../helpers/setupBasePath';

const NON_EXISTENT_PAGE_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const sampleContent = (text: string, id = 'id') => ({
  content: [
    {
      props: { children: text, id },
      type: 'HeadingBlock',
    },
  ],
  root: {},
});

describe('pages', () => {
  setupBaseUrl('http://cms-api.velo.localhost/pages');

  describe('create → patch → read', () => {
    const initialBody = {
      name: 'Untitled',
      data: sampleContent('Hello, world', 'h1'),
    };

    let pageId: string;

    it(`POST ${axios.defaults.baseURL}/ → 201 and returns id`, async () => {
      const res = await axios.post('/', initialBody);

      expect(res.status).toBe(201);
      expect(res.data).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: initialBody.name,
          data: expect.any(Object),
        })
      );
      expect(isUuidV4(res.data.id)).toBe(true);

      pageId = res.data.id;
    });

    it(`GET ${axios.defaults.baseURL}/:id → 200 with ViewPageDto`, async () => {
      const res = await axios.get(`/${pageId}`);

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          name: initialBody.name,
          data: expect.any(Object),
        })
      );
    });

    it(`GET ${axios.defaults.baseURL}/ → 200 and includes created page summary`, async () => {
      const res = await axios.get('/');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some((p: any) => p.id === pageId && typeof p.name === 'string')
      ).toBe(true);
    });

    it(`PATCH ${axios.defaults.baseURL}/:id (rename) → 200 and returns ViewPageDto`, async () => {
      const rename = { name: 'Bike Fit — FAQ' };
      const res = await axios.patch(`/${pageId}`, rename);

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          name: rename.name,
          data: expect.any(Object),
        })
      );
    });

    it(`GET ${axios.defaults.baseURL}/:id → 200 reflects renamed page`, async () => {
      const res = await axios.get(`/${pageId}`);

      expect(res.status).toBe(200);
      expect(res.data.name).toBe('Bike Fit — FAQ');
    });

    it(`PATCH ${axios.defaults.baseURL}/:id (update data) → 200 and returns ViewPageDto`, async () => {
      const newData = { data: sampleContent('Welcome to Velo Bikes', 'hero') };
      const res = await axios.patch(`/${pageId}`, newData);

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          name: expect.any(String),
          data: expect.objectContaining({
            content: expect.any(Array),
            root: expect.any(Object),
          }),
        })
      );
    });

    describe('negative tests', () => {
      it(`PATCH ${axios.defaults.baseURL}/:id with empty body → 400`, async () => {
        await expect(axios.patch(`/${pageId}`, {})).rejects.toMatchObject({
          response: { status: 400 },
        });
      });

      it(`PATCH ${axios.defaults.baseURL}/:id with data as string → 400`, async () => {
        await expect(
          axios.patch(`/${pageId}`, { data: 'not-an-object' })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`PATCH ${axios.defaults.baseURL}/:id with data as array → 400`, async () => {
        await expect(
          axios.patch(`/${pageId}`, { data: [] })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`PATCH ${axios.defaults.baseURL}/not-a-uuid → 400`, async () => {
        await expect(
          axios.patch('/not-a-uuid', { name: 'x' })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`PATCH ${axios.defaults.baseURL}/:id unknown id → 404`, async () => {
        await expect(
          axios.patch(`/${NON_EXISTENT_PAGE_ID}`, { name: 'x' })
        ).rejects.toMatchObject({ response: { status: 404 } });
      });
    });
  });
});
