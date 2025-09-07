import { AdminToastContext } from './AdminToastContext';
import { useContext } from 'react';

export function useAdminToast() {
  const context = useContext(AdminToastContext);

  if (!context) {
    throw new Error('useAdminToast must be used within <AdminWrapper />');
  }

  return context;
}
