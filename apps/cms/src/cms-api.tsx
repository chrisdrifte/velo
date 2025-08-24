import {
  QueryClient,
  mutationOptions,
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { createPuckPage } from '@velo/puck-helpers';
import { viteEnv } from '@velo/env';
import { z } from 'zod';

const createPath = (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) => {
  const path = Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(new RegExp(`:${key}`, 'g'), String(value)),
    pathTemplate,
  );

  return path;
};

const get = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  return await fetch(endpoint).then((response) => response.json());
};

export async function mutate<T = unknown>(
  pathTemplate: string,
  params: Record<string, unknown> = {},
  body: unknown,
): Promise<T | undefined> {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(endpoint, {
    method: 'PATCH',
    headers: isFormData
      ? {}
      : {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
    body: isFormData ? (body as FormData) : JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `PATCH ${endpoint} failed: ${res.status} ${res.statusText}${text ? ` – ${text}` : ''}`,
    );
  }

  // No content
  if (res.status === 204) return undefined;

  return (await res.json()) as T;
}

const pageKey = (params: { pageId?: string } = {}) =>
  params ? (['cms-api', 'pages', params] as const) : (['pages'] as const);

/**
 * API health
 */

export const healthcheck = () =>
  get('/')
    .then(() => true)
    .catch(() => false);

export const healthcheckQueryOptions = queryOptions({
  queryKey: ['cms-api', 'healthcheck'],
  queryFn: () => healthcheck(),
});

/**
 * Page Summaries
 */

export const PageSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    name: z.string(),
  })
  .strict();

export const PageSummaryArraySchema = z.array(PageSummarySchema);

export type PageSummary = z.infer<typeof PageSummarySchema>;

export const pages = () =>
  get('/pages').then((result) => PageSummaryArraySchema.parse(result));

export const pagesQueryOptions = queryOptions({
  queryKey: pageKey(),
  queryFn: () => pages(),
});

/**
 * Page
 */

const getPage = async function (
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  try {
    const result = await get(pathTemplate, params);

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

export const PageSchema = z
  .object({
    name: z.string(),
    data: z.record(z.string(), z.unknown()),
  })
  .strict();

export type Page = z.infer<typeof PageSchema>;

export const page = (params: { pageId: string }) =>
  getPage('/pages/:pageId', params).then((result) => PageSchema.parse(result));

export const pageQueryOptions = (params: { pageId: string }) =>
  queryOptions({
    queryKey: pageKey(params),
    queryFn: () => page(params),
  });

export const RenamePageSchema = z.object({
  name: z.string(),
});

export type RenamePageSchema = z.infer<typeof RenamePageSchema>;

export const renamePage = ({
  pageId,
  name,
}: {
  pageId: string;
  name: RenamePageSchema['name'];
}) =>
  mutate('/pages/:pageId', { pageId }, { name }).then((result) =>
    PageSchema.parse(result),
  );

export const renamePageMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<Page, Error, RenamePageSchema, { previous?: Page }>({
    mutationKey: [...pageKey(params), 'rename'],
    mutationFn: (vars) =>
      renamePage({ pageId: params.pageId, name: vars.name }),

    // optimistic
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: pageKey(params) });

      const previous = queryClient.getQueryData<Page>(pageKey(params));

      if (previous) {
        queryClient.setQueryData<Page>(pageKey(params), {
          ...previous,
          name: vars.name,
        });
      }
      return { previous };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(pageKey(params), ctx.previous);
      }
    },

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey(params), data);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: pageKey() });
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });

export const useRenamePageMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(renamePageMutationOptions(qc, { pageId }));
};

export const SavePageDataSchema = z.object({
  data: z.record(z.string(), z.unknown()),
});

export type SavePageDataSchema = z.infer<typeof SavePageDataSchema>;

export const savePageData = ({
  pageId,
  data,
}: {
  pageId: string;
  data: SavePageDataSchema['data'];
}) =>
  mutate('/pages/:pageId', { pageId }, { data }).then((result) =>
    PageSchema.parse(result),
  );

export const savePageDataMutationOptions = (
  queryClient: QueryClient,
  params: { pageId: string },
) =>
  mutationOptions<Page, Error, SavePageDataSchema, { previous?: Page }>({
    mutationKey: [...pageKey(params), 'saveData'],
    mutationFn: (vars) =>
      savePageData({ pageId: params.pageId, data: vars.data }),

    // optimistic
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: pageKey(params) });

      const previous = queryClient.getQueryData<Page>(pageKey(params));

      if (previous) {
        queryClient.setQueryData<Page>(pageKey(params), {
          ...previous,
          data: vars.data,
        });
      }
      return { previous };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(pageKey(params), ctx.previous);
      }
    },

    onSuccess: (data) => {
      queryClient.setQueryData(pageKey(params), data);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: pageKey(params) });
    },
  });

export const useSavePageDataMutation = (pageId: string) => {
  const qc = useQueryClient();
  return useMutation(savePageDataMutationOptions(qc, { pageId }));
};

/**
 * Page Routes
 */

export const PageRouteSummarySchema = z
  .object({
    id: z.uuid({ version: 'v4' }),
    language: z.string(),
    path: z.string(),
    pageId: z.uuid({ version: 'v4' }),
  })
  .strict();

export const PageRouteSummaryArraySchema = z.array(PageRouteSummarySchema);

export type PageRouteSummary = z.infer<typeof PageRouteSummarySchema>;

export const pageRoutes = () =>
  get('/page-routes').then((result) =>
    PageRouteSummaryArraySchema.parse(result),
  );

export const pageRoutesQueryOptions = queryOptions({
  queryKey: ['page-routes'],
  queryFn: () => pageRoutes(),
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
