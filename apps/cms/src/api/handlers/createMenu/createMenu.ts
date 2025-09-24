import { nodeEnv } from '@velo/env';
import type { CreateMenuData } from './CreateMenuData';
import type { CreateMenuResponseData } from './CreateMenuResponseData';
import { createMenuResponseSchema } from './createMenuResponseSchema';

export async function createMenu(data: CreateMenuData): Promise<CreateMenuResponseData> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create menu: ${response.status} ${errorText}`);
  }

  const json = await response.json();
  return createMenuResponseSchema.parse(json);
}