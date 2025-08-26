import { PageSchema } from './PageSchema';
import { createPuckPage } from '@velo/puck-helpers';
import { get } from '../../client/get';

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

export const page = (params: { pageId: string }) =>
  getPage('/pages/:pageId', params).then((result) => PageSchema.parse(result));
