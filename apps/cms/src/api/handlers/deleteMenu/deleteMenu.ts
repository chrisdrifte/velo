import { nodeEnv } from '@velo/env';

export async function deleteMenu(id: string): Promise<void> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus/${id}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to delete menu: ${response.status} ${errorText}`);
  }
}