import 'dotenv/config';

import express from 'express';
import packageJson from '../package.json';
import { registerPlausibleRoutes } from './routes/plausible';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const basePath = process.env.BASE_PATH ?? '/';

registerPlausibleRoutes(app, basePath);

app.get(basePath, (_req, res) =>
  res.status(200).send({ version: packageJson.version })
);

app.listen(port, () => {
  console.log(`[tracker-proxy] listening on http://localhost:${port}`);
});
