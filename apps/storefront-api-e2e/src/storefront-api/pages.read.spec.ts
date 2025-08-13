import axios from 'axios';

const hex64 = (ch: string) => ch.repeat(64);
const nowIso = () => new Date().toISOString();

const sampleData = (text: string, id = 'id') => ({
  content: [{ type: 'HeadingBlock', props: { children: text, id } }],
  root: {},
});

describe('pages (read)', () => {
  const base = '/pages';

  const lang = 'es-ES';
  const path1 = `/E2E-Resolve-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const path2 = `${path1}-alias`;

  const eventId = '33333333-3333-4333-8333-333333333333';
  const pageId = '44444444-4444-4444-8444-444444444444';

  it('setup: insert', async () => {
    await axios.post(`${base}`, {
      eventId,
      pageId,
      occurredAt: nowIso(),
      rows: [
        {
          language: lang,
          path: path1,
          name: 'Sobre nosotros',
          data: sampleData('Hola'),
          contentHash: hex64('a'),
          publishedAt: nowIso(),
        },
      ],
    });
  });

  it('GET /pages/resolve → 200 returns latest by language+path', async () => {
    const res = await axios.get(`${base}/resolve`, {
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
    const res = await axios.get(`${base}/sitemap/${lang}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);

    const hasPage = res.data.some((r: any) => r.path === path1);

    expect(hasPage).toBe(true);
  });
});
