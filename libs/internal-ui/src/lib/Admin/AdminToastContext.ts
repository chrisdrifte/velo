import { AdminToastProps } from './AdminToast';
import React from 'react';
import { noop } from '@velo/helpers';

type Toast = {
  variant: AdminToastProps['variant'];
  title: AdminToastProps['title'];
};

export const AdminToastContext = React.createContext<{
  addToast: (toast: Toast) => void;
}>({ addToast: noop });
