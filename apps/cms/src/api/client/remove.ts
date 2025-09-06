import { createPath } from '../helpers/createPath';
import { viteEnv } from '@velo/env';

export async function remove<T = unknown>(
  pathTemplate: string,
  params: Record<string, unknown> = {},
) {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  const res = await fetch(endpoint, {
    method: 'DELETE',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `DELETE ${endpoint} failed: ${res.status} ${res.statusText}${text ? ` – ${text}` : ''}`,
    );
  }

  // No content
  if (res.status === 204) return undefined;

  return (await res.json()) as T;
}
