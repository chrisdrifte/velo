import '@radix-ui/themes/styles.css';

import { Theme } from '@radix-ui/themes';

type VeloWrapperProps = React.PropsWithChildren;

export const VeloWrapper = ({ children }: VeloWrapperProps) => {
  return <Theme>{children}</Theme>;
};
