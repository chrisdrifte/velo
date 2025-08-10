import { tracker } from '@velo/tracker';

export function plausibleEvents() {
  tracker.track('pageView', (data) => {
    console.log('plausible saw ', 'pageView', data);
  });

  tracker.track('productClick', (data) => {
    console.log('plausible saw ', 'productClick', data);
  });
}
