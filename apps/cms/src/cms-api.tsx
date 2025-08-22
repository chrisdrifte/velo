import { NotFoundError } from './errors/NotFoundError';
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';

const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {}
) {
  const rootUrl =
    typeof window === 'undefined'
      ? process.env.CMS_API_URL
      : import.meta.env.VITE_CMS_API_URL;

  const path = Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(new RegExp(`:${key}`, 'g'), String(value)),
    pathTemplate
  );

  const endpoint = new URL(path, rootUrl).toString();

  console.log(rootUrl, path, endpoint);

  const result = await fetch(endpoint).then((response) => response.json());

  if (!result) {
    throw new NotFoundError();
  }

  return result;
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
  queryKey: [pages.name],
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
    queryKey: [page.name, params],
    queryFn: () => page(params),
  });
