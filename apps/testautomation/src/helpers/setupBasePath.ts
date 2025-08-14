import axios from 'axios';

export function setupBasePath(basePath: string) {
  const host = process.env.HOST ?? 'dev.shopvelo.io';
  const port = process.env.PORT ?? '3000';

  axios.defaults.baseURL = `http://${host}:${port}${basePath}`;
}
