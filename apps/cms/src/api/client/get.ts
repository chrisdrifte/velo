import { createPath } from '../helpers/createPath';
import { viteEnv } from '@velo/env';

export const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  return await fetch(endpoint).then((response) => response.json());
};
