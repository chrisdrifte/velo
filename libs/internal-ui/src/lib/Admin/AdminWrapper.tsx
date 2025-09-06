import '@radix-ui/themes/styles.css';

import * as Toast from '@radix-ui/react-toast';

import { Theme } from '@radix-ui/themes';

export type AdminWrapperProps = React.PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  return (
    <Theme>
      <Toast.Provider duration={4000}>
        {children}

        <Toast.Viewport className="fixed bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] outline-none z-[1000]" />
      </Toast.Provider>
    </Theme>
  );
};
