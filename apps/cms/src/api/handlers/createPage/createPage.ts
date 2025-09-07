import { CreatePageData } from './CreatePageData';
import { create } from '../../client/create';
import { createPageResponseSchema } from './createPageResponseSchema';

export const createPage = (body: CreatePageData) =>
  create(
    '/pages',
    {},
    { name: body.name, data: { root: { props: { title: body.name } } } },
  ).then((result) => createPageResponseSchema.parse(result));
