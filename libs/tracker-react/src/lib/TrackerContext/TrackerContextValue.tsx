import { ContextualData } from './ContextualData';
import { RefObject } from 'react';

export type TrackerContextValue = {
  contextualDataRef: RefObject<ContextualData>;
  addContextualData: (key: string, data: ContextualData[string]) => void;
  deleteContextualData: (key: string) => void;
  clearContextualData: () => void;
};
