import axios from 'axios';
import { genPath } from '../../helpers/genPath';
import { isUuidV4 } from '../../helpers/isUuidV4';
import { rootUrl } from '../../helpers/root';
import { setupBaseUrl } from '../../helpers/setupBasePath';

const NON_EXISTENT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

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

  const res = await axios.post(`${rootUrl()}/cms-api/pages`, body);
  return res.data.id as string;
};

describe('page-routes', () => {
  setupBaseUrl('http://cms-api.velo.localhost/page-routes');

  let pageId: string;
  let routeId: string;
  const lang = 'en';
  const path = genPath('E2E-Route');

  beforeAll(async () => {
    pageId = await createTestPage();
  });

  it(`POST ${axios.defaults.baseURL}/ → 201`, async () => {
    const res = await axios.post('/', {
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

  it(`GET ${axios.defaults.baseURL}/ → 200 and includes created route`, async () => {
    const res = await axios.get('/');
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

  it(`GET ${axios.defaults.baseURL}/:id → 200`, async () => {
    const res = await axios.get(`/${routeId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(routeId);
  });

  it(`PATCH ${axios.defaults.baseURL}/:id change path → 200`, async () => {
    const newPath = genPath('E2E-Route2');
    const res = await axios.patch(`/${routeId}`, {
      path: newPath,
    });
    expect(res.status).toBe(200);
    expect(res.data.path).toBe(newPath);
  });

  describe('negative', () => {
    it(`POST ${axios.defaults.baseURL}/ duplicate language+path → 409`, async () => {
      await expect(
        axios.post('/', {
          language: lang,
          path: path,
          pageId,
        })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it(`POST ${axios.defaults.baseURL}/ path missing leading slash → 400`, async () => {
      await expect(
        axios.post('/', {
          language: lang,
          path: 'no-slash',
          pageId,
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it(`GET ${axios.defaults.baseURL}/:id invalid UUID → 400`, async () => {
      await expect(axios.get('/not-a-uuid')).rejects.toMatchObject({
        response: { status: 400 },
      });
    });

    it(`GET ${axios.defaults.baseURL}/:id non-existent → 404`, async () => {
      await expect(axios.get(`/${NON_EXISTENT_ID}`)).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
