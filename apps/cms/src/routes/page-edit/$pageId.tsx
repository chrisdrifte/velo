import { createFileRoute, useLoaderData } from '@tanstack/react-router';

import { Puck } from '@measured/puck';
import { fetchPage } from '../../api/pages';
import { puckConfig } from '@velo/puck-config';

export const Route = createFileRoute('/page-edit/$pageId')({
  loader: ({ params }) => fetchPage(params.pageId),
  component: PageEdit,
});

function PageEdit() {
  const loaderData = useLoaderData({ from: '/page-edit/$pageId' });

  return (
    <Puck
      config={puckConfig}
      data={loaderData.data}
      onPublish={(data) => {
        console.log('Publish', data);
        return undefined;
      }}
    />
  );
}
