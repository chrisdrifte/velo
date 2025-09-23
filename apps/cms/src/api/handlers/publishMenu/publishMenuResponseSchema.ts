import z from 'zod';
import { menuItemSchema } from '../../schemas/menuItemSchema';

const MenuEventSchema = z
  .object({
    type: z.literal('CmsMenuPublished@v1'),
    eventId: z.string(),
    slug: z.string(),
    name: z.string(),
    language: z.string(),
    items: z.array(menuItemSchema),
    contentHash: z
      .string()
      .regex(/^[a-f0-9]{64}$/, 'expected 64-char hex (sha256)'),
    publishedAt: z.string(),
    occurredAt: z.string(),
  })
  .strict();

export const publishMenuResponseSchema = z
  .object({
    message: z.literal('Published'),
    event: MenuEventSchema,
  })
  .strict();

export type PublishMenuResponseData = z.infer<typeof publishMenuResponseSchema>;