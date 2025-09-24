import { nodeEnv } from '@velo/env';
import { z } from 'zod';
import { MenuItemSchema } from '../../schemas/menus/MenuItemSchema';

const getMenuResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  language: z.string(),
  data: z.array(MenuItemSchema),
  updatedAt: z.string(),
});

export type GetMenuResponseData = z.infer<typeof getMenuResponseSchema>;

export async function getMenu(id: string): Promise<GetMenuResponseData> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus/${id}`;
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get menu: ${response.status} ${errorText}`);
  }

  const json = await response.json();
  return getMenuResponseSchema.parse(json);
}