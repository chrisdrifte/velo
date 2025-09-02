import { create } from '../../client/create';
import { publishPageResponseSchema } from './publishPageResponseSchema';

export const publishPage = ({ pageId }: { pageId: string }) =>
  create('/pages/:pageId/publish', { pageId }, {}).then((result) =>
    publishPageResponseSchema.parse(result),
  );
