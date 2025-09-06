import { CreatePageBody } from './CreatePageBody';
import { create } from '../../client/create';
import { createPageResponseSchema } from './createPageResponseSchema';

export const createPage = (body: CreatePageBody) =>
  create(
    '/pages',
    {},
    { name: body.name, data: { root: { props: { title: body.name } } } },
  ).then((result) => createPageResponseSchema.parse(result));
