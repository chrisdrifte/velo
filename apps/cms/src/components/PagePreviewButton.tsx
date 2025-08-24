import { Button, ButtonProps, Spinner } from '@radix-ui/themes';

import { DesktopIcon } from '@radix-ui/react-icons';
import { Link } from '@tanstack/react-router';

export type PagePreviewButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  pageId: string;
  isSaving?: boolean;
};

export function PagePreviewButton({
  pageId,
  isSaving = false,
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
        {!isSaving ? <DesktopIcon /> : <Spinner />}
      </Button>
    </Link>
  );
}
