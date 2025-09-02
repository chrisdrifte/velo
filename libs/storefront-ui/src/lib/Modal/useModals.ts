import { ModalsContext } from './ModalsContext';
import React from 'react';

export function useModals() {
  const context = React.useContext(ModalsContext);

  if (!context) {
    throw new Error('useModals must be used within a <ModalsProvider />');
  }

  return context;
}
