import { tracker } from '@velo/tracker';

export function plausibleEvents() {
  tracker.track('pageView', () => {
    console.log('plausible saw ', 'pageView');
  });
}
