import { useRef } from 'react';
import { TrackerContext } from './TrackerContext';

export function TrackerProvider({ children }: React.PropsWithChildren) {
  const context = useRef<Record<string, unknown>>({});

  const addContext = (additionalContext: object) => {
    Object.assign(context, additionalContext);
  };

  const deleteContext = (key: string) => {
    Object.assign(context, { [key]: undefined });
  };

  const clearContext = () => {
    context.current = {};
  };

  return (
    <TrackerContext.Provider
      value={{
        context: structuredClone(context.current),
        addContext,
        deleteContext,
        clearContext,
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
}
