import { EventMap, EventName, tracker as _tracker } from '@velo/tracker';
import { useContext, useMemo } from 'react';

import { ContextualData } from '../TrackerContext/ContextualData';
import { TrackerContext } from '../TrackerContext/TrackerContext';
import { noop } from '@velo/helpers';

export function useTracker({ consent }: { consent: boolean }) {
  const {
    contextualDataRef: context,
    addContextualData: addContext,
    deleteContextualData: deleteContext,
    clearContextualData: clearContext,
  } = useContext(TrackerContext);

  const tracker = useMemo(
    () => ({
      addContext,

      deleteContext,

      clearContext,

      emit: async <T extends EventName>(
        eventName: T,
        eventDataOrFn:
          | EventMap[T]
          | ((contextualData: ContextualData) => EventMap[T])
      ) => {
        if (typeof eventDataOrFn === 'function') {
          const fn = eventDataOrFn;

          try {
            return _tracker.emit(
              eventName,
              fn(Object.freeze(structuredClone(context.current)))
            );
          } catch (err) {
            console.error('Failed to track', eventName, err);
          }
          return noop;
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
