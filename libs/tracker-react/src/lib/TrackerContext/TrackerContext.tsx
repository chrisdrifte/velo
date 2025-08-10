import React from 'react';
import { TrackerContextValue } from './TrackerContextValue';
import { noop } from '@velo/helpers';

export const TrackerContext = React.createContext<TrackerContextValue>({
  contextualDataRef: { current: {} },
  addContextualData: noop,
  deleteContextualData: noop,
  clearContextualData: noop,
});
