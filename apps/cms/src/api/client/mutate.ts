import { createPath } from '../helpers/createPath';
import { viteEnv } from '@velo/env';

export async function mutate<T = unknown>(
  pathTemplate: string,
  params: Record<string, unknown> = {},
  body: unknown,
): Promise<T | undefined> {
  const rootUrl = viteEnv({ resolve: 'CMS_API_URL' });
  const path = createPath(pathTemplate, params);
  const endpoint = new URL(path, rootUrl).toString();

  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(endpoint, {
    method: 'PATCH',
    headers: isFormData
      ? {}
      : {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
    body: isFormData ? (body as FormData) : JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `PATCH ${endpoint} failed: ${res.status} ${res.statusText}${text ? ` – ${text}` : ''}`,
    );
  }

  // No content
  if (res.status === 204) return undefined;

  return (await res.json()) as T;
}
