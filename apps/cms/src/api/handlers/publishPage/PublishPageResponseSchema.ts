import z from 'zod';

const RouteSchema = z
  .object({
    language: z.string(),
    path: z.string().regex(/^\/[^\s]*$/),
  })
  .strict();

const EventSchema = z
  .object({
    type: z.literal('CmsPagePublished@v1'),
    eventId: z.uuid({ version: 'v4' }),
    name: z.string(),
    data: z.record(z.string(), z.unknown()),
    routes: z.array(RouteSchema).nonempty(),
    contentHash: z
      .string()
      .regex(/^[a-f0-9]{64}$/, 'expected 64-char hex (sha256)'),
    publishedAt: z.iso.datetime({ offset: true }),
    occurredAt: z.iso.datetime({ offset: true }),
  })
  .strict();

export const PublishPageResponseSchema = z
  .object({
    message: z.literal('Published'),
    event: EventSchema,
  })
  .strict();

export type PublishPageResponseSchema = z.infer<
  typeof PublishPageResponseSchema
>;
