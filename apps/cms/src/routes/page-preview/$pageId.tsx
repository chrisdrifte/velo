import * as cmsApi from '../../cms-api';

import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { puckConfig } from '@velo/puck-config';
import { useSuspenseQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/page-preview/$pageId')({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      cmsApi.pageQueryOptions({ pageId: params.pageId }),
    );
    return null;
  },
  component: PagePreview,
});

function PagePreview() {
  const { pageId } = Route.useParams();
  const { data: page } = useSuspenseQuery(cmsApi.pageQueryOptions({ pageId }));

  return <Render config={puckConfig} data={page.data} />;
}
