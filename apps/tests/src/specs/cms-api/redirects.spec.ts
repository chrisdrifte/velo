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

describe('redirects', () => {
  setupBaseUrl('http://cms-api.velo.localhost/redirects');

  let redirectId: string;
  const lang = 'en';
  const path = genPath('E2E-Redirect');
  const url1 = 'https://dev.shopvelo.io:3000/test-redirect';
  const url2 = 'https://dev.shopvelo.io:3000/updated';

  it(`POST ${axios.defaults.baseURL}/ → 201`, async () => {
    const res = await axios.post('/', {
      language: lang,
      path,
      url: url1,
      httpCode: 302,
    });
    expect(res.status).toBe(201);
    expect(isUuidV4(res.data.id)).toBe(true);
    expect(res.data.language).toBe(lang);
    expect(res.data.path).toBe(path);
    expect(res.data.url).toBe(url1);
    expect(res.data.httpCode).toBe(302);
    redirectId = res.data.id;
  });

  it(`GET ${axios.defaults.baseURL}/ → 200 and includes created redirect`, async () => {
    const res = await axios.get('/');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
    expect(
      res.data.some(
        (r: any) =>
          r.id === redirectId &&
          r.language === lang &&
          r.path === path &&
          r.url === url1 &&
          r.httpCode === 302
      )
    ).toBe(true);
  });

  it(`GET ${axios.defaults.baseURL}/:id → 200`, async () => {
    const res = await axios.get(`/${redirectId}`);
    expect(res.status).toBe(200);
    expect(res.data.id).toBe(redirectId);
  });

  it(`PATCH ${axios.defaults.baseURL}/:id change URL and code → 200`, async () => {
    const res = await axios.patch(`/${redirectId}`, {
      url: url2,
      httpCode: 301,
    });
    expect(res.status).toBe(200);
    expect(res.data.url).toBe(url2);
    expect(res.data.httpCode).toBe(301);
  });

  describe('negative', () => {
    it(`POST ${axios.defaults.baseURL}/ duplicate language+path → 409`, async () => {
      await expect(
        axios.post('/', { language: lang, path, url: url1 })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it(`POST ${axios.defaults.baseURL}/ conflicts with existing page-route (same language+path) → 409`, async () => {
      const pageId = await createTestPage();
      const conflictPath = genPath('E2E-Route-Conflict');
      await axios.post(`${rootUrl()}/cms-api/page-routes`, {
        language: lang,
        path: conflictPath,
        pageId,
      });

      await expect(
        axios.post('/', {
          language: lang,
          path: conflictPath,
          url: url1,
        })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it(`POST ${axios.defaults.baseURL}/ path missing leading slash → 400`, async () => {
      await expect(
        axios.post('/', { language: lang, path: 'bad', url: url1 })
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
