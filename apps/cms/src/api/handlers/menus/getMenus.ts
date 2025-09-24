import { nodeEnv } from '@velo/env';
import { z } from 'zod';

const getMenusResponseSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    language: z.string(),
    updatedAt: z.string(),
  })
);

export type GetMenusResponseData = z.infer<typeof getMenusResponseSchema>;

export async function getMenus(): Promise<GetMenusResponseData> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus`;
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get menus: ${response.status} ${errorText}`);
  }

  const json = await response.json();
  return getMenusResponseSchema.parse(json);
}