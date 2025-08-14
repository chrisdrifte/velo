import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@velo/i18n';
import { puckConfig } from '@velo/puck-config';
import { useEffect } from 'react';
import { useTracker } from '@velo/tracker-react';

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

  const tracker = useTracker({ consent: true });

  useEffect(() => {
    tracker.addContext('page', { url: window.location.href });
  }, [tracker]);

  useEffect(() => {
    tracker.emit('pageView', {
      url: window.location.href,
    });
  }, [tracker]);

  return (
    <>
      {state.dict['storefront-ui'].Slider.next}
      <Render config={puckConfig} data={state.cms} />
      <button
        type="button"
        onClick={() => tracker.emit('productClick', { id: '1' })}
      >
        Product click
      </button>
    </>
  );
}
