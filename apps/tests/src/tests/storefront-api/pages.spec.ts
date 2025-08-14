import axios from 'axios';
import { genHex64 } from '../../helpers/genHex64';
import { genIsoDatetime } from '../../helpers/genIsoDatetime';
import { setupBasePath } from '../../helpers/setupBasePath';

const sampleData = (text: string, id = 'id') => ({
  content: [{ type: 'HeadingBlock', props: { children: text, id } }],
  root: {},
});

describe('pages', () => {
  describe('insert', () => {
    setupBasePath('/storefront-api/pages');

    const lang = 'en-GB';
    const path = `/E2E-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

    const eventId = '11111111-1111-4111-8111-111111111111';

    it(`POST ${axios.defaults.baseURL} → 200 inserts a new version`, async () => {
      const body = {
        eventId,
        occurredAt: genIsoDatetime(),
        rows: [
          {
            language: lang,
            path,
            name: 'About Us',
            data: sampleData('Hello'),
            contentHash: genHex64('a'),
            publishedAt: genIsoDatetime(),
          },
        ],
      };

      const res = await axios.post('/', body);
      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          inserted: 1,
          skipped: 0,
        })
      );
    });

    it(`POST ${axios.defaults.baseURL} with same contentHash → 200 (skipped)`, async () => {
      const body = {
        eventId,
        occurredAt: genIsoDatetime(),
        rows: [
          {
            language: lang,
            path,
            name: 'About Us',
            data: sampleData('Hello again'),
            contentHash: genHex64('a'), // unchanged
            publishedAt: genIsoDatetime(),
          },
        ],
      };

      const res = await axios.post('/', body);
      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          inserted: 0,
          skipped: 1,
        })
      );
    });

    it(`POST ${axios.defaults.baseURL} → 200 inserts newer content`, async () => {
      // now insert a fresh version which should trigger pruning of the old one
      const res = await axios.post('/', {
        eventId,
        occurredAt: genIsoDatetime(),
        rows: [
          {
            language: lang,
            path,
            name: 'About Us (Fresh)',
            data: sampleData('Fresh'),
            contentHash: genHex64('c'),
            publishedAt: genIsoDatetime(),
          },
        ],
      });

      expect(res.status).toBe(200);
      expect(res.data.inserted).toBe(1);
      expect(res.data.skipped).toBe(0);
    });

    describe('negative', () => {
      it(`POST ${axios.defaults.baseURL} with empty rows → 400`, async () => {
        await expect(
          axios.post('/', {
            eventId,
            occurredAt: genIsoDatetime(),
            rows: [],
          })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`POST ${axios.defaults.baseURL} with invalid language → 400`, async () => {
        await expect(
          axios.post('/', {
            eventId,
            occurredAt: genIsoDatetime(),
            rows: [
              {
                language: 'english',
                path: '/x',
                name: 'Bad',
                data: {},
                contentHash: genHex64('d'),
                publishedAt: genIsoDatetime(),
              },
            ],
          })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`POST ${axios.defaults.baseURL} with path missing leading slash → 400`, async () => {
        await expect(
          axios.post('/', {
            eventId,
            occurredAt: genIsoDatetime(),
            rows: [
              {
                language: 'en',
                path: 'nope',
                name: 'Bad',
                data: {},
                contentHash: genHex64('e'),
                publishedAt: genIsoDatetime(),
              },
            ],
          })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });

      it(`POST ${axios.defaults.baseURL} with invalid contentHash → 400`, async () => {
        await expect(
          axios.post('/', {
            eventId,
            occurredAt: genIsoDatetime(),
            rows: [
              {
                language: 'en',
                path: '/x',
                name: 'Bad',
                data: {},
                contentHash: 'not-64-hex',
                publishedAt: genIsoDatetime(),
              },
            ],
          })
        ).rejects.toMatchObject({ response: { status: 400 } });
      });
    });
  });

  describe('read', () => {
    setupBasePath('/storefront-api/pages');

    const lang = 'es-ES';
    const path1 = `/E2E-Resolve-${Date.now()}-${Math.floor(
      Math.random() * 1e6
    )}`;

    const eventId = '33333333-3333-4333-8333-333333333333';

    beforeAll(async () => {
      await axios.post(`/`, {
        eventId,
        occurredAt: genIsoDatetime(),
        rows: [
          {
            language: lang,
            path: path1,
            name: 'Sobre nosotros',
            data: sampleData('Hola'),
            contentHash: genHex64('a'),
            publishedAt: genIsoDatetime(),
          },
        ],
      });
    });

    it('GET /pages/resolve → 200 returns latest by language+path', async () => {
      const res = await axios.get(`/resolve`, {
        params: { language: lang, path: path1 },
      });

      expect(res.status).toBe(200);
      expect(res.data).toEqual(
        expect.objectContaining({
          language: lang,
          path: path1,
          name: expect.any(String),
          data: expect.any(Object),
          contentHash: expect.any(String),
          publishedAt: expect.any(String),
        })
      );
    });

    it('GET /pages/sitemap/:language → 200', async () => {
      const res = await axios.get(`/sitemap/${lang}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.data)).toBe(true);

      const hasPage = res.data.some((r: any) => r.path === path1);

      expect(hasPage).toBe(true);
    });
  });
});
