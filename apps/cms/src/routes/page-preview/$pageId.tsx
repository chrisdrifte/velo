import { Content, Footer, Header } from '@velo/storefront-ui';

import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { pageQueryOptions } from '../../api/handlers/page/pageQueryOptions';
import { puckConfig } from '@velo/puck-config';
import { useSuspenseQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/page-preview/$pageId')({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      pageQueryOptions({ pageId: params.pageId }),
    );
    return null;
  },
  component: PagePreview,
});

function PagePreview() {
  const { pageId } = Route.useParams();
  const { data: page } = useSuspenseQuery(pageQueryOptions({ pageId }));


  

  return (
    <main>
      <Header />
      <Content>
        <Render config={puckConfig} data={page.data} />
      </Content>
      <Footer />
    </main>
  );
}
