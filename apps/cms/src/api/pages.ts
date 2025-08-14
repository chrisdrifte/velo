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

export const fetchPages = async () => {
  return axios
    .get<Array<PageSummary>>('http://dev.shopvelo.io:3000/cms-api/pages')
    .then((r) => r.data);
};

export const fetchPage = async (pageId: string) => {
  const page = await axios
    .get<Page>(`http://dev.shopvelo.io:3000/cms-api/pages/${pageId}`)
    .then((r) => r.data);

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
