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
  title,
  isOpen = false,
  onIsOpenChange = noop,
}: React.PropsWithChildren<AdminToastProps>) {
  const getDynamicProps = (): {
    color: Callout.RootProps['color'];
    icon: React.ReactNode;
  } => {
    switch (variant) {
      case 'default':
        return {
          color: 'gray',
          icon: <InfoCircledIcon />,
        };

      case 'info':
        return {
          color: 'blue',
          icon: <InfoCircledIcon />,
        };

      case 'warning':
        return {
          color: 'orange',
          icon: <ExclamationTriangleIcon />,
        };

      case 'error':
        return {
          color: 'red',
          icon: <ExclamationTriangleIcon />,
        };

      case 'success':
        return {
          color: 'green',
          icon: <CheckCircledIcon />,
        };
    }
  };

  const { color, icon } = getDynamicProps();

  return (
    <Toast.Root
      open={isOpen}
      onOpenChange={onIsOpenChange}
      className="z-[100] translate-x-(--radix-toast-swipe-move-x) bg-white"
    >
      <Callout.Root color={color} variant="surface">
        <Callout.Icon>{icon}</Callout.Icon>

        <Callout.Text>
          <Toast.Title className="font-bold">{title}</Toast.Title>
          <Toast.Description>{children}</Toast.Description>
        </Callout.Text>
      </Callout.Root>

      <Toast.Close aria-label="Close" />
    </Toast.Root>
  );
}
