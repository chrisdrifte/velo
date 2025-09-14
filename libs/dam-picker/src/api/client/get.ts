import { viteEnv } from '@velo/env';

export const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'DAM_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  return await fetch(endpoint).then((response) => response.json());
};

function createPath(template: string, params: Record<string, unknown>): string {
  let path = template;
  for (const [key, value] of Object.entries(params)) {
    path = path.replace(`:${key}`, String(value));
  }
  return path;
}