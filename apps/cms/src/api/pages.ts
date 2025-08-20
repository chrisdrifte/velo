import { NotFoundError } from '../errors/NotFoundError';
import axios from 'axios';
import { queryOptions } from '@tanstack/react-query';

export type PageSummary = {
  id: string;
  name: string;
};

export type Page = {
  id: string;
  name: string;
  data: object;
};

const cmsApiUrl = import.meta.env.VITE_CMS_API_URL;
const pagesUrl = new URL('pages', cmsApiUrl).toString();

export const fetchPages = async () => {
  console.log('Fetch', pagesUrl);

  return axios.get<Array<PageSummary>>(pagesUrl).then((r) => r.data);
};

export const fetchPage = async (pageId: string) => {
  const pageUrl = new URL(pageId, pagesUrl).toString();

  const page = await axios.get<Page>(pageUrl).then((r) => r.data);

  if (!page) {
    throw new NotFoundError();
  }

  return page;
};

export const pageQueryOptions = (pageId: string) =>
  queryOptions({
    queryKey: ['pages', { pageId }],
    queryFn: () => fetchPage(pageId),
  });

export const pagesQueryOptions = queryOptions({
  queryKey: ['pages'],
  queryFn: () => fetchPages(),
});
