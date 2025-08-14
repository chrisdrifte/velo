import { cms } from '../clients/cms';
import { storefront } from '../clients/storefront';
import { waitUntil } from '../waiters/waitUntil';

export type PublishInput = {
  language: string;
  path: string;
  name?: string;
  data?: unknown;
  timeoutMs?: number;
};

export async function publishPageAndWaitLive({
  language,
  path,
  name,
  data,
  timeoutMs = 30_000,
}: PublishInput): Promise<{ pageId: string }> {
  const pageName = name ?? `E2E ${new Date().toISOString()}`;
  const pageData = data ?? {
    content: [
      { type: 'HeadingBlock', props: { children: 'Hello, world', id: 'hero' } },
    ],
    root: {},
  };

  const { id: pageId } = await cms.createPage({
    name: pageName,
    data: pageData,
  });
  await cms.createRoute({ language, path, pageId });
  await cms.publishPage(pageId);

  await waitUntil(async () => storefront.resolves(language, path), {
    timeoutMs,
  });

  return { pageId };
}
