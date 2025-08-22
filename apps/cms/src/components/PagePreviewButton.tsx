import { Button, ButtonProps } from '@radix-ui/themes';

import { DesktopIcon } from '@radix-ui/react-icons';
import { Link } from '@tanstack/react-router';

export type PagePreviewButtonProps = Omit<ButtonProps, 'color'> & {
  pageId: string;
};

export function PagePreviewButton({
  pageId,
  ...buttonProps
}: PagePreviewButtonProps) {
  return (
    <Link to="/page-preview/$pageId" params={{ pageId }}>
      <Button color="gray" {...buttonProps}>
        <DesktopIcon />
        Preview
      </Button>
    </Link>
  );
}
