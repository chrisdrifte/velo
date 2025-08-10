import { plausible } from './plausible';
import { tracker } from '@velo/tracker';

export function plausibleEvents() {
  tracker.track('pageView', (props) => {
    console.log('plausible saw ', 'pageView', props);
    plausible('customPageView', { props });
  });

  tracker.track('productClick', (props) => {
    console.log('plausible saw ', 'productClick', props);
    plausible('customProductClick', { props });
  });
}
