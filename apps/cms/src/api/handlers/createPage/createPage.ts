import { create } from '../../client/create';
import { createPageResponseSchema } from './createPageResponseSchema';

export const createPage = ({ name }: { name: string }) =>
  create(
    '/pages',
    {},
    { name, data: { root: { props: { title: name } } } },
  ).then((result) => createPageResponseSchema.parse(result));
