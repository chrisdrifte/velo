import { Render } from '@measured/puck';
import { createFileRoute } from '@tanstack/react-router';
import { fetchPageForPath } from '../api/pagesResolve';
import { puckConfig } from '@velo/puck-config';
import { useEffect } from 'react';
import { useTracker } from '@velo/tracker-react';

export const Route = createFileRoute('/$')({
  component: Page,
  loader: ({ params }) => {
    const path = '/' + (params._splat ?? '');
    return fetchPageForPath('en', path);
  },
});

function Page() {
  const tracker = useTracker({ consent: true });

  useEffect(() => {
    tracker.addContext('page', { url: window.location.href });
  }, [tracker]);

  useEffect(() => {
    tracker.emit('pageView', {
      url: window.location.href,
    });
  }, [tracker]);

  const loaderData = Route.useLoaderData();

  return <Render config={puckConfig} data={loaderData.data} />;
}
