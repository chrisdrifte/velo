import { Button, ButtonProps } from '@radix-ui/themes';

import { DesktopIcon } from '@radix-ui/react-icons';
import { Link } from '@tanstack/react-router';

export type PagePreviewButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  pageId: string;
};

export function PagePreviewButton({
  pageId,
  ...buttonProps
}: PagePreviewButtonProps) {
  return (
    <Link to="/page-preview/$pageId" params={{ pageId }}>
      <Button
        color="gray"
        aria-label="Preview"
        title="Preview"
        {...buttonProps}
      >
        <DesktopIcon />
      </Button>
    </Link>
  );
}
