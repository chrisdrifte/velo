import { create } from '../../client/create';
import { z } from 'zod';

const publishMenuResponseSchema = z.object({
  message: z.string(),
  event: z.object({
    type: z.string(),
    eventId: z.string(),
    slug: z.string(),
    name: z.string(),
    items: z.array(z.any()),
    contentHash: z.string(),
    publishedAt: z.string(),
    occurredAt: z.string(),
  }),
});

export const publishMenu = ({ menuId }: { menuId: string }) =>
  create(`/menus/${menuId}/publish`, {}, {}).then((result) =>
    publishMenuResponseSchema.parse(result),
  );