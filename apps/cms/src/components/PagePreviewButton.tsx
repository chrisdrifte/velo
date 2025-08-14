import { Button, ButtonProps } from '@radix-ui/themes';

import { DesktopIcon } from '@radix-ui/react-icons';

export type PagePreviewButtonProps = Omit<ButtonProps, 'color'>;

export function PagePreviewButton(props: PagePreviewButtonProps) {
  return (
    <Button color="gray" {...props}>
      <DesktopIcon />
      Preview
    </Button>
  );
}
