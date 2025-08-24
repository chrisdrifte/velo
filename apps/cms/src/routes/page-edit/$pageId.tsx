import * as cmsApi from '../../cms-api';

import { createFileRoute, useLoaderData } from '@tanstack/react-router';

import { Puck } from '@measured/puck';
import { puckConfig } from '@velo/puck-config';
import { useEffect } from 'react';
import { useSavePageDataMutation } from '../../cms-api';

export const Route = createFileRoute('/page-edit/$pageId')({
  loader: async ({ params }) => ({ page: await cmsApi.page(params) }),
  component: PageEdit,
});

function PageEdit() {
  const loaderData = useLoaderData({ from: '/page-edit/$pageId' });

  const { pageId } = Route.useParams();

  const savePageData = useSavePageDataMutation(pageId);

  // fix issue where puck editor does not appear until resize event is called
  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, []);

  return (
    <Puck
      config={puckConfig}
      data={loaderData.page.data}
      onPublish={async (data) => {
        await savePageData.mutateAsync({ data });
      }}
    />
  );
}
