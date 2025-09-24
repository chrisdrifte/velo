import { nodeEnv } from '@velo/env';
import type { UpdateMenuData } from './UpdateMenuData';
import type { UpdateMenuResponseData } from './UpdateMenuResponseData';
import { updateMenuResponseSchema } from './updateMenuResponseSchema';

export async function updateMenu(id: string, data: UpdateMenuData): Promise<UpdateMenuResponseData> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus/${id}`;
  
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update menu: ${response.status} ${errorText}`);
  }

  const json = await response.json();
  return updateMenuResponseSchema.parse(json);
}