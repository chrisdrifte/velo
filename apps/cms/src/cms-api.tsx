import { createPuckPage } from '@velo/puck-helpers';
import { queryOptions } from '@tanstack/react-query';
import { viteEnv } from '@velo/env';
import { z } from 'zod';

const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });

  const path = Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(new RegExp(`:${key}`, 'g'), String(value)),
    pathTemplate,
  );

  const endpoint = new URL(path, rootUrl).toString();

  try {
    const result = await fetch(endpoint).then((response) => response.json());

    if (!result) {
      return createPuckPage({
        name: 'Not found',
        content: 'This page does not exist',
      });
    }

    return result;
  } catch (err) {
    return createPuckPage({
      name: 'Error',
      content: err instanceof Error ? err.message : 'Something went wrong',
    });
  }
};

/**
 * Page Summaries
 */

export const PageSummarySchema = z
  .object({
    id: z.string(),
    name: z.string(),
  })
  .strict();

export const PageSummaryArraySchema = z.array(PageSummarySchema);

export type PageSummary = z.infer<typeof PageSummarySchema>;

export const pages = () =>
  get('/pages').then((result) => PageSummaryArraySchema.parse(result));

export const pagesQueryOptions = queryOptions({
  queryKey: ['pages'],
  queryFn: () => pages(),
});

/**
 * Page
 */

export const PageSchema = z
  .object({
    name: z.string(),
    data: z.record(z.string(), z.unknown()),
  })
  .strict();

export type Page = z.infer<typeof PageSchema>;

export const page = (params: { pageId: string }) =>
  get('/pages/:pageId', params).then((result) => PageSchema.parse(result));

export const pageQueryOptions = (params: { pageId: string }) =>
  queryOptions({
    queryKey: ['pages', params],
    queryFn: () => page(params),
  });

/**
 * Redirects
 */

export const RedirectSummarySchema = z
  .object({
    id: z.string(),
    language: z.string(),
    path: z.string(),
    url: z.string(),
    httpCode: z.number(),
  })
  .strict();

export const RedirectSummaryArraySchema = z.array(RedirectSummarySchema);

export type RedirectSummary = z.infer<typeof RedirectSummarySchema>;

export const redirects = () =>
  get('/redirects').then((result) => RedirectSummaryArraySchema.parse(result));

export const redirectsQueryOptions = queryOptions({
  queryKey: ['redirects'],
  queryFn: () => redirects(),
});
