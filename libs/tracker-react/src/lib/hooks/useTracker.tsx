import { useContext, useMemo } from 'react';
import { TrackerContext } from '../TrackerContext/TrackerContext';
import { tracker as _tracker, EventMap, EventName } from '@velo/tracker';

export function useTracker({ consent }: { consent: boolean }) {
  const { context, addContext, deleteContext, clearContext } =
    useContext(TrackerContext);

  const tracker = useMemo(
    () => ({
      addContext,

      deleteContext,

      clearContext,

      emit: async <T extends EventName>(
        eventName: T,
        eventDataOrFn:
          | EventMap[T]
          | ((context: Record<string, unknown>) => EventMap[T])
      ) => {
        if (typeof eventDataOrFn === 'function') {
          const fn = eventDataOrFn;

          try {
            _tracker.emit(eventName, fn(Object.freeze(context)));
          } catch (err) {
            console.error('Failed to track', eventName, err);
          }
          return;
        }

        const eventData = eventDataOrFn;
        return _tracker.emit(eventName, eventData);
      },
    }),
    [addContext, clearContext, context, deleteContext]
  );

  if (!consent) {
    return {
      addContext,
      deleteContext,
      clearContext,
      emit: () => Promise.resolve(),
    };
  }

  return tracker;
}
