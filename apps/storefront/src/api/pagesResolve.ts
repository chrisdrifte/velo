import { NotFoundError } from '../errors/NotFoundError';
import axios from 'axios';
import { queryOptions } from '@tanstack/react-query';
import { viteEnv } from '@velo/env';

export type Page = {
  language: string;
  path: string;
  name: string;
  data: Record<string, unknown>;
  contentHash: string;
  publishedAt: string;
};

export const fetchPageForPath = async (language: string, path: string) => {
  // avoid dangerous paths
  if (path.includes('-api')) {
    throw new NotFoundError();
  }

  const storefrontApiUrl = viteEnv({ resolve: 'STOREFRONT_API_URL' });

  const page = await axios
    .get<Page>(
      `${storefrontApiUrl}/pages/resolve?language=${language}&path=${encodeURIComponent(
        path
      )}`
    )
    .then((r) => r.data);

  console.log('Loaded', path, page);

  if (!page) {
    throw new NotFoundError();
  }

  if (!page.data || typeof page.data !== 'object' || !('root' in page.data)) {
    throw new NotFoundError();
  }

  return page;
};

export const fetchPageForPathOptions = (language: string, path: string) =>
  queryOptions({
    queryKey: ['page', { language, path }],
    queryFn: () => fetchPageForPath(language, path),
  });
