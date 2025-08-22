import * as cmsApi from '../../cms-api';

import { createFileRoute, useLoaderData } from '@tanstack/react-router';

import { Render } from '@measured/puck';
import { puckConfig } from '@velo/puck-config';

export const Route = createFileRoute('/page-preview/$pageId')({
  loader: async ({ params }) => ({ page: await cmsApi.page(params) }),
  component: PagePreview,
});

function PagePreview() {
  const loaderData = useLoaderData({ from: '/page-preview/$pageId' });

  return <Render config={puckConfig} data={loaderData.page.data} />;
}
