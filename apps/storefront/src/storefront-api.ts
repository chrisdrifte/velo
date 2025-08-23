import { createPuckPage } from '@velo/puck-helpers';
import { queryOptions } from '@tanstack/react-query';
import { viteEnv } from '@velo/env';
import { z } from 'zod';

const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {}
) {
  const rootUrl = viteEnv({ resolve: 'STOREFRONT_API_URL' });

  const path = Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(new RegExp(`:${key}`, 'g'), String(value)),
    pathTemplate
  );

  const endpoint = new URL(path, rootUrl).toString();

  try {
    return await fetch(endpoint).then((response) => response.json());
  } catch (err) {
    return createPuckPage({
      name: 'Error',
      content: err instanceof Error ? err.message : 'Something went wrong',
    });
  }
};

export const ResolvedPageSchema = z
  .object({
    language: z.string(),
    path: z.string(),
    name: z.string(),
    data: z.object({}).loose(),
    contentHash: z.string(),
    publishedAt: z.string(),
  })
  .strict();

export type ResolvedPage = z.infer<typeof ResolvedPageSchema>;

export type ResolvedPageParams = { language: string; path: string };

export const resolvedPage = ({ language, path }: ResolvedPageParams) =>
  get('/pages/resolve?language=:language&path=:path', {
    language,
    path: encodeURIComponent(path),
  }).then((result) => ResolvedPageSchema.parse(result));

export const resolvedPageQueryOptions = (params: ResolvedPageParams) =>
  queryOptions({
    queryKey: ['resolvedPage', params],
    queryFn: () => resolvedPage(params),
  });
