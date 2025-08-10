import { plausible } from './plausible';
import { tracker } from '@velo/tracker';

export function plausibleEvents() {
  tracker.track('pageView', (eventData) => {
    plausible('customPageView', { props: eventData });
  });

  tracker.track('productClick', (eventData) => {
    plausible('customProductClick', { props: eventData });
  });
}
