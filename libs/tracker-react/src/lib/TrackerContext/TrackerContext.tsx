import React from 'react';
import { TrackerContextValue } from './TrackerContextValue';
import { noop } from '@velo/helpers';

export const TrackerContext = React.createContext<TrackerContextValue>({
  context: {},
  addContext: noop,
  deleteContext: noop,
  clearContext: noop,
});
