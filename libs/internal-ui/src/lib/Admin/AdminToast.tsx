import * as Toast from '@radix-ui/react-toast';

import {
  CheckCircledIcon,
  ExclamationTriangleIcon,
  InfoCircledIcon,
} from '@radix-ui/react-icons';

import { Callout } from '@radix-ui/themes';
import { noop } from '@velo/helpers';

export type AdminToastProps = {
  variant?: 'default' | 'info' | 'warning' | 'error' | 'success';
  duration?: number;
  title?: string;
  isOpen?: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
};

export function AdminToast({
  children,
  variant = 'default',
  duration = 4000,
  title,
  isOpen = false,
  onIsOpenChange = noop,
}: React.PropsWithChildren<AdminToastProps>) {
  const getDynamicProps = (): {
    label: string;
    color: Callout.RootProps['color'];
    icon: React.ReactNode;
  } => {
    switch (variant) {
      case 'default':
        return {
          label: 'Notification',
          color: 'gray',
          icon: <InfoCircledIcon />,
        };

      case 'info':
        return {
          label: 'Notification',
          color: 'blue',
          icon: <InfoCircledIcon />,
        };

      case 'warning':
        return {
          label: 'Warning',
          color: 'orange',
          icon: <ExclamationTriangleIcon />,
        };

      case 'error':
        return {
          label: 'Error',
          color: 'red',
          icon: <ExclamationTriangleIcon />,
        };

      case 'success':
        return {
          label: 'Notification',
          color: 'green',
          icon: <CheckCircledIcon />,
        };
    }
  };

  const { label, color, icon } = getDynamicProps();

  return (
    <Toast.Provider label={label} duration={duration}>
      <Toast.Root
        open={isOpen}
        onOpenChange={onIsOpenChange}
        className="z-[100] translate-x-(--radix-toast-swipe-move-x)"
      >
        <Callout.Root color={color}>
          <Callout.Icon>{icon}</Callout.Icon>

          <Callout.Text>
            <Toast.Title className="font-bold">{title}</Toast.Title>
            <Toast.Description>{children}</Toast.Description>
          </Callout.Text>
        </Callout.Root>

        <Toast.Close aria-label="Close" />
      </Toast.Root>

      <Toast.Viewport className="fixed bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] outline-none z-[100]" />
    </Toast.Provider>
  );
}
