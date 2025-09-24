import { z } from 'zod';

const Primitive = z.union([z.string(), z.number(), z.boolean(), z.null()]);

export const menuItemSchema: z.ZodSchema<any> = z.lazy(() => 
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    url: z.string().min(1), // allow relative
    metadata: z.record(z.string(), Primitive).optional(),
    children: z.array(menuItemSchema).optional(),
  })
);

export type MenuItem = z.infer<typeof menuItemSchema>;