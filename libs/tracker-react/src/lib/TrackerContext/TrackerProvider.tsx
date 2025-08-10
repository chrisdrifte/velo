import { TrackerContext } from './TrackerContext';
import { useRef } from 'react';

export function TrackerProvider({ children }: React.PropsWithChildren) {
  const contextualDataRef = useRef<Record<string, Record<string, string>>>({});

  const addContextualData = (key: string, additionalContext: object) => {
    Object.assign(contextualDataRef.current, { [key]: additionalContext });
  };

  const deleteContextualData = (key: string) => {
    Object.assign(contextualDataRef.current, { [key]: undefined });
  };

  const clearContextualData = () => {
    contextualDataRef.current = {};
  };

  return (
    <TrackerContext.Provider
      value={{
        contextualDataRef,
        addContextualData,
        deleteContextualData,
        clearContextualData,
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
}
