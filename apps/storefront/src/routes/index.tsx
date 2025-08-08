import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@velo/i18n';
import { puckConfig } from '@velo/puck-config';

export const Route = createFileRoute('/')({
  component: Home,
  loader: async () => {
    const dict = await i18n.en();

    return {
      dict,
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

  console.log('i18n', state.dict);

  return <Render config={puckConfig} data={state.cms} />;
}
