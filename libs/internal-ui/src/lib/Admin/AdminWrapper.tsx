import '@radix-ui/themes/styles.css';

import { Theme } from '@radix-ui/themes';

export type AdminWrapperProps = React.PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  return <Theme>{children}</Theme>;
};
