import axios from 'axios';

const NON_EXISTENT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const isUuidV4 = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    v
  );

const genPath = (prefix: string) =>
  `/${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

const createTestPage = async () => {
  const body = {
    name: 'E2E Test Page',
    data: {
      content: [
        { type: 'HeadingBlock', props: { children: 'Hello', id: 'h1' } },
      ],
      root: {},
    },
  };
  const res = await axios.post('/pages', body);
  return res.data.id as string;
};

describe('page-routes', () => {
  let pageId: string;
  let routeId: string;
  const lang = 'en';
  const path = genPath('E2E-Route');

  beforeAll(async () => {
    pageId = await createTestPage();
  });

  it('POST /page-routes → 201', async () => {
    const res = await axios.post('/page-routes', {
      language: lang,
      path: path,
      pageId,
    });
    expect(res.status).toBe(201);
    expect(isUuidV4(res.data.id)).toBe(true);
    expect(res.data.language).toBe(lang);
    expect(res.data.path).toBe(path);
    expect(res.data.pageId).toBe(pageId);
    routeId = res.data.id;
  });

  it('GET /page-routes → 200 and includes created route', async () => {
    const res = await axios.get('/page-routes');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
    expect(
      res.data.some(
        (r: any) =>
          r.id === routeId &&
          r.language === lang &&
          r.path === path &&
          r.pageId === pageId
      )
    ).toBe(true);
  });

  it('GET /page-routes/:id → 200', async () => {
    const res = await axios.get(`/page-routes/${routeId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(routeId);
  });

  it('PATCH /page-routes/:id change path → 200', async () => {
    const newPath = genPath('E2E-Route2');
    const res = await axios.patch(`/page-routes/${routeId}`, {
      path: newPath,
    });
    expect(res.status).toBe(200);
    expect(res.data.path).toBe(newPath);
  });

  describe('negative', () => {
    it('POST /page-routes duplicate language+path → 409', async () => {
      await expect(
        axios.post('/page-routes', {
          language: lang,
          path: path,
          pageId,
        })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it('POST /page-routes path missing leading slash → 400', async () => {
      await expect(
        axios.post('/page-routes', {
          language: lang,
          path: 'no-slash',
          pageId,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it('GET /page-routes/:id invalid UUID → 400', async () => {
      await expect(axios.get('/page-routes/not-a-uuid')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it('GET /page-routes/:id non-existent → 404', async () => {
      await expect(
        axios.get(`/page-routes/${NON_EXISTENT_ID}`)
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
