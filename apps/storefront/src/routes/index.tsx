import { createFileRoute } from '@tanstack/react-router';
import { puckConfig } from '@velo/puck-config';
import { Render } from '@measured/puck';

export const Route = createFileRoute('/')({
  component: Home,
  loader: async () => {
    return {
      cms: {
        content: [
          {
            props: { children: 'Hello, storefront', id: 'id' },
            type: 'HeadingBlock',
          },
        ],
        root: {},
      },
    };
  },
});

function Home() {
  const state = Route.useLoaderData();

  return <Render config={puckConfig} data={state.cms} />;
}
