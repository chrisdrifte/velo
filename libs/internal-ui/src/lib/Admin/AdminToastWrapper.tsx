import '@radix-ui/themes/styles.css';

import * as Toast from '@radix-ui/react-toast';

import { AdminToast, AdminToastProps } from './AdminToast';

import { AdminToastContext } from './AdminToastContext';
import { Portal } from '@radix-ui/themes';
import { useState } from 'react';

type Toast = {
  id: string;
  variant: AdminToastProps['variant'];
  title: AdminToastProps['title'];
  isOpen: boolean;
  onIsOpenChange: (isOpen: boolean) => void;
};

export type AdminToastWrapperProps = React.PropsWithChildren;

export const AdminToastWrapper = ({ children }: AdminToastWrapperProps) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id' | 'isOpen' | 'onIsOpenChange'>) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [
      ...prev,
      {
        ...toast,
        id,
        isOpen: true,
        onIsOpenChange: (isOpen) => !isOpen && removeToast(id),
      },
    ]);
  };

  const removeToast = (toastIdToRemove: Toast['id']) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== toastIdToRemove));
  };

  return (
    <Toast.Provider duration={4000}>
      <AdminToastContext.Provider value={{ addToast }}>
        {children}

        <Portal container={document.body}>
          {toasts.map((toast) => (
            <AdminToast
              key={toast.id}
              variant={toast.variant}
              title={toast.title}
              isOpen={toast.isOpen}
              onIsOpenChange={toast.onIsOpenChange}
            />
          ))}
        </Portal>
      </AdminToastContext.Provider>
      <Toast.Viewport className="fixed bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] outline-none z-[1000]" />
    </Toast.Provider>
  );
};
