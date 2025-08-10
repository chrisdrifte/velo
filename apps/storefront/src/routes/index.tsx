import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { i18n } from '@velo/i18n';
import { puckConfig } from '@velo/puck-config';
import { useTracker } from '@velo/tracker-react';
import { useEffect } from 'react';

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
    tracker.addContext({ url: window.location.href });
  }, [tracker]);

  useEffect(() => {
    tracker.emit('pageView', (context) => ({
      url: context.url as string,
    }));
  }, [tracker]);

  return (
    <>
      <Render config={puckConfig} data={state.cms} />
      <button
        onClick={() =>
          tracker
            .emit('pageView', { url: window.location.href })
            .then(() => window.location.reload())
        }
      />
    </>
  );
}
