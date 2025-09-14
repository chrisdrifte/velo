import { viteEnv } from '@velo/env';
import { replaceTemplateParams } from '@velo/helpers';

export const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'DAM_API_URL_PUBLIC' });
  const path = replaceTemplateParams(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  return await fetch(endpoint).then((response) => response.json());
};