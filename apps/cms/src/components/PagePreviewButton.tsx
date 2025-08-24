import { Button, ButtonProps, Spinner } from '@radix-ui/themes';

import { DesktopIcon } from '@radix-ui/react-icons';
import { Link } from '@tanstack/react-router';

export type PagePreviewButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  pageId: string;
  isSaving?: boolean;
  withText?: boolean;
};

export function PagePreviewButton({
  pageId,
  isSaving = false,
  withText = false,
  ...buttonProps
}: PagePreviewButtonProps) {
  if (isSaving) {
    return (
      <Button
        color="gray"
        aria-label="Preview"
        title="Preview"
        disabled={true}
        {...buttonProps}
      >
        <Spinner />
        {withText && 'Preview Page'}
      </Button>
    );
  }

  return (
    <Link to="/page-preview/$pageId" params={{ pageId }}>
      <Button
        color="gray"
        aria-label="Preview"
        title="Preview"
        {...buttonProps}
      >
        <DesktopIcon />
        {withText && 'Preview Page'}
      </Button>
    </Link>
  );
}
