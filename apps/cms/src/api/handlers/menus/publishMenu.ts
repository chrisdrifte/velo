import { create } from '../../client/create';
import { z } from 'zod';

const publishMenuResponseSchema = z.object({
  type: z.literal('CmsMenuPublished@v1'),
  eventId: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  items: z.array(z.any()),
  contentHash: z.string(),
  publishedAt: z.string(),
  occurredAt: z.string(),
});

export const publishMenu = (id: string) =>
  create('/menus/:id/publish', { id }, {}).then((result) => publishMenuResponseSchema.parse(result));