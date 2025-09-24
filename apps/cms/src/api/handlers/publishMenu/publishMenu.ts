import { nodeEnv } from '@velo/env';

export async function publishMenu(id: string): Promise<{ message: string; event: any }> {
  const url = `${nodeEnv('CMS_API_URL_INTERNAL')}/menus/${id}/publish`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to publish menu: ${response.status} ${errorText}`);
  }

  return response.json();
}