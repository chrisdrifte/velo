import axios from 'axios';

const hex64 = (ch: string) => ch.repeat(64);
const nowIso = () => new Date().toISOString();

const sampleData = (text: string, id = 'id') => ({
  content: [{ type: 'HeadingBlock', props: { children: text, id } }],
  root: {},
});

describe('pages (insert)', () => {
  const base = '/pages';

  const lang = 'en-GB';
  const path = `/E2E-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

  const eventId = '11111111-1111-4111-8111-111111111111';
  const pageId = '22222222-2222-4222-8222-222222222222';

  it('POST /pages → 200 inserts a new version', async () => {
    const body = {
      eventId,
      pageId,
      pageVersion: 1,
      occurredAt: nowIso(),
      rows: [
        {
          language: lang,
          path,
          name: 'About Us',
          data: sampleData('Hello'),
          isCanonical: true,
          contentHash: hex64('a'),
          publishedAt: nowIso(),
        },
      ],
    };

    const res = await axios.post(base, body);
    expect(res.status).toBe(200);
    expect(res.data).toEqual(
      expect.objectContaining({
        inserted: 1,
        skipped: 0,
      })
    );
  });

  it('POST /pages with same contentHash → 200 (skipped)', async () => {
    const body = {
      eventId,
      pageId,
      pageVersion: 2,
      occurredAt: nowIso(),
      rows: [
        {
          language: lang,
          path,
          name: 'About Us',
          data: sampleData('Hello again'),
          isCanonical: true,
          contentHash: hex64('a'), // unchanged
          publishedAt: nowIso(),
        },
      ],
    };

    const res = await axios.post(base, body);
    expect(res.status).toBe(200);
    expect(res.data).toEqual(
      expect.objectContaining({
        inserted: 0,
        skipped: 1,
      })
    );
  });

  it('POST /pages → 200 inserts newer content', async () => {
    // now insert a fresh version which should trigger pruning of the old one
    const res = await axios.post(base, {
      eventId,
      pageId,
      pageVersion: 4,
      occurredAt: nowIso(),
      rows: [
        {
          language: lang,
          path,
          name: 'About Us (Fresh)',
          data: sampleData('Fresh'),
          isCanonical: true,
          contentHash: hex64('c'),
          publishedAt: nowIso(),
        },
      ],
    });

    expect(res.status).toBe(200);
    expect(res.data.inserted).toBe(1);
    expect(res.data.skipped).toBe(0);
  });

  describe('negative', () => {
    it('POST /pages with empty rows → 400', async () => {
      await expect(
        axios.post(base, {
          eventId,
          pageId,
          pageVersion: 5,
          occurredAt: nowIso(),
          rows: [],
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it('POST /pages with invalid language → 400', async () => {
      await expect(
        axios.post(base, {
          eventId,
          pageId,
          pageVersion: 6,
          occurredAt: nowIso(),
          rows: [
            {
              language: 'english',
              path: '/x',
              name: 'Bad',
              data: {},
              isCanonical: false,
              contentHash: hex64('d'),
              publishedAt: nowIso(),
            },
          ],
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it('POST /pages with path missing leading slash → 400', async () => {
      await expect(
        axios.post(base, {
          eventId,
          pageId,
          pageVersion: 7,
          occurredAt: nowIso(),
          rows: [
            {
              language: 'en',
              path: 'nope',
              name: 'Bad',
              data: {},
              isCanonical: false,
              contentHash: hex64('e'),
              publishedAt: nowIso(),
            },
          ],
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });

    it('POST /pages with invalid contentHash → 400', async () => {
      await expect(
        axios.post(base, {
          eventId,
          pageId,
          pageVersion: 8,
          occurredAt: nowIso(),
          rows: [
            {
              language: 'en',
              path: '/x',
              name: 'Bad',
              data: {},
              isCanonical: false,
              contentHash: 'not-64-hex',
              publishedAt: nowIso(),
            },
          ],
        })
      ).rejects.toMatchObject({ response: { status: 400 } });
    });
  });
});
