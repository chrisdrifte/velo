import axios from 'axios';

const NON_EXISTENT_PAGE_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const isUuidV4 = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    v
  );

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
  describe('create → patch → read', () => {
    const initialBody = {
      name: 'Untitled',
      data: sampleContent('Hello, world', 'h1'),
    };

    let pageId: string;

    it('POST /pages → 201 and returns id', async () => {
      const res = await axios.post('/pages', initialBody);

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

    it('GET /pages/:id → 200 with ViewPageDto', async () => {
      const res = await axios.get(`/pages/${pageId}`);

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          name: initialBody.name,
          data: expect.any(Object),
        })
      );
    });

    it('GET /pages → 200 and includes created page summary', async () => {
      const res = await axios.get('/pages');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);
      expect(
        res.data.some((p: any) => p.id === pageId && typeof p.name === 'string')
      ).toBe(true);
    });

    it('PATCH /pages/:id (rename) → 200 and returns ViewPageDto', async () => {
      const rename = { name: 'Bike Fit — FAQ' };
      const res = await axios.patch(`/pages/${pageId}`, rename);

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          name: rename.name,
          data: expect.any(Object),
        })
      );
    });

    it('GET /pages/:id → 200 reflects renamed page', async () => {
      const res = await axios.get(`/pages/${pageId}`);

      expect(res.status).toBe(200);
      expect(res.data.name).toBe('Bike Fit — FAQ');
    });

    it('PATCH /pages/:id (update data) → 200 and returns ViewPageDto', async () => {
      const newData = { data: sampleContent('Welcome to Velo Bikes', 'hero') };
      const res = await axios.patch(`/pages/${pageId}`, newData);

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
      it('PATCH /pages/:id with empty body → 400', async () => {
        await expect(axios.patch(`/pages/${pageId}`, {})).rejects.toMatchObject(
          { response: { status: 400 } }
        );
      });

      it('PATCH /pages/:id with data as string → 400', async () => {
        await expect(
          axios.patch(`/pages/${pageId}`, { data: 'not-an-object' })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it('PATCH /pages/:id with data as array → 400', async () => {
        await expect(
          axios.patch(`/pages/${pageId}`, { data: [] })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it('PATCH /pages/not-a-uuid → 400', async () => {
        await expect(
          axios.patch('/pages/not-a-uuid', { name: 'x' })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it('PATCH /pages/:id unknown id → 404', async () => {
        await expect(
          axios.patch(`/pages/${NON_EXISTENT_PAGE_ID}`, { name: 'x' })
        ).rejects.toMatchObject({ response: { status: 404 } });
      });
    });
  });
});
