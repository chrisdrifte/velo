import {
  ContextualData,
  EventMap,
  EventName,
  tracker as _tracker,
} from '@velo/tracker';
import { useContext, useMemo } from 'react';

import { TrackerContext } from '../TrackerContext/TrackerContext';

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
        eventDataOrFn: EventMap[T]
      ) => {
        const eventData = eventDataOrFn;
        const contextualData: ContextualData = Object.freeze(
          structuredClone(context.current)
        );

        return _tracker.emit(eventName, eventData, contextualData);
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
