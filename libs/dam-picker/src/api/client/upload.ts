import { viteEnv } from '@velo/env';

export const upload = async function (formData: FormData) {
  const rootUrl = viteEnv({ resolve: 'DAM_API_URL_PUBLIC' });
  const endpoint = new URL('/assets', rootUrl).toString();

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  return await response.json();
};