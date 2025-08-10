import { plausible } from './plausible';
import { tracker } from '@velo/tracker';

export function plausibleEvents() {
  tracker.track('pageView', (props) => {
    plausible('customPageView', { props });
  });

  tracker.track('productClick', (props) => {
    plausible('customProductClick', { props });
  });
}
