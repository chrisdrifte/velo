import { createFileRoute, useLoaderData } from '@tanstack/react-router';

import { Render } from '@measured/puck';
import { fetchPage } from '../../api/pages';
import { puckConfig } from '@velo/puck-config';

export const Route = createFileRoute('/page-preview/$pageId')({
  loader: ({ params }) => fetchPage(params.pageId),
  component: Preview,
});

function Preview() {
  const loaderData = useLoaderData({ from: '/page-preview/$pageId' });

  return <Render config={puckConfig} data={loaderData.data} />;
}
