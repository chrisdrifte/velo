import { PublishPageResponseSchema } from './PublishPageResponseSchema';
import { create } from '../../client/create';

export const publishPage = ({ pageId }: { pageId: string }) =>
  create('/pages/:pageId/publish', { pageId }, {}).then((result) =>
    PublishPageResponseSchema.parse(result),
  );
