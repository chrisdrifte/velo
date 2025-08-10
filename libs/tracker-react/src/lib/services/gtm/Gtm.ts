import { useTrack } from '../../hooks/useTrack';
import { dataLayerPush } from './dataLayerPush';

export function Gtm() {
  useTrack('pageView', (data) => {
    dataLayerPush({
      eventName: 'page_view',
      url: data.url,
    });
  });

  return null;
}
