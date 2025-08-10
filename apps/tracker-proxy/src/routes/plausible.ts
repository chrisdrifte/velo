import express, { Express, Request, Router } from 'express';

const FORWARD_RESP_HEADERS = [
  'cache-control',
  'etag',
  'last-modified',
  'expires',
  'surrogate-control',
  'vary',
];

const FORWARD_REQ_HEADERS = [
  'if-none-match',
  'if-modified-since',
  'accept-encoding',
  'accept-language',
  'user-agent',
];

function removeLocalhostChecks(content: string) {
  if (process.env.NODE_ENV !== 'development') {
    return content;
  }

  return content.replaceAll('localhost', 'localhost-disabled');
}

function pickRequestHeaders(req: Request) {
  const h: Record<string, string> = {};
  for (const k of FORWARD_REQ_HEADERS) {
    const v = req.get(k);
    if (v) h[k] = v;
  }
  return h;
}

export function registerPlausibleRoutes(app: Express, basePath: string) {
  const router: Router = express.Router();

  router.get('/plausible.js', async (req, res) => {
    const src = process.env.PLAUSIBLE_SRC;

    if (!src) {
      res.setHeader('content-type', 'application/javascript; charset=utf-8');
      res.status(500).send('console.error("Missing target script")');
      return;
    }

    try {
      const upstream = await fetch(src, {
        headers: pickRequestHeaders(req),
      });

      if (upstream.status === 304) {
        FORWARD_RESP_HEADERS.forEach((h) => {
          const v = upstream.headers.get(h);
          if (v) res.setHeader(h, v);
        });
        res.status(304).end();
        return;
      }

      if (!upstream.ok) {
        res.status(upstream.status).send(`Upstream ${src} failed`);
        return;
      }

      const text = await upstream.text();
      const rewritten = removeLocalhostChecks(text);

      FORWARD_RESP_HEADERS.forEach((h) => {
        const v = upstream.headers.get(h);
        if (v) res.setHeader(h, v);
      });

      res.setHeader('content-type', 'application/javascript; charset=utf-8');
      res.status(200).send(rewritten);
    } catch (err) {
      console.error(err);
      res.setHeader('content-type', 'application/javascript; charset=utf-8');
      res.status(502).send('console.error("Could not fetch target script")');
    }
  });

  app.use(basePath, router);
}
