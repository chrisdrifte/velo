import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@velo/i18n';
import { puckConfig } from '@velo/puck-config';
import { useEffect } from 'react';
import { useTracker } from '@velo/tracker-react';

export const Route = createFileRoute('/')({
  component: Home,
  loader: async () => {
    const dict = i18n.en;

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

  const tracker = useTracker({ consent: true });

  useEffect(() => {
    tracker.addContext('page', { url: window.location.href });
  }, [tracker]);

  useEffect(() => {
    tracker.emit('pageView', (context) => ({
      url: context.page.url as string,
    }));
  }, [tracker]);

  return (
    <>
      <Render config={puckConfig} data={state.cms} />
      <button
        type="button"
        onClick={() =>
          tracker
            .emit('productClick', { id: '1' })
            .then((event) => console.log('Product was clicked', event))
        }
      >
        Product click
      </button>
    </>
  );
}
