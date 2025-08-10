import { useRef, useEffect } from 'react';
import { EventMap, EventName, tracker } from '@velo/tracker';

export function useTrack<T extends EventName>(
  eventName: T,
  fn: (eventData: EventMap[T]) => void | Promise<void>
) {
  const isTrackedRef = useRef(false);

  useEffect(() => {
    if (isTrackedRef.current) {
      return;
    }

    tracker.track(eventName, fn);

    isTrackedRef.current = true;
  }, [eventName, fn]);
}
