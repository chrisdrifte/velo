import '@radix-ui/themes/styles.css';

import { AdminToastWrapper } from './AdminToastWrapper';
import { Theme } from '@radix-ui/themes';

export type AdminWrapperProps = React.PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  return (
    <Theme>
      <AdminToastWrapper>{children}</AdminToastWrapper>
    </Theme>
  );
};
