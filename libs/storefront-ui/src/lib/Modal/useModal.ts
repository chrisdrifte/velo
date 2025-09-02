import { ModalContext } from './ModalContext';
import React from 'react';

export function useModal() {
  const context = React.useContext(ModalContext);

  if (!context) {
    throw new Error('useModal must be used within a <Modal />');
  }

  return context;
}
