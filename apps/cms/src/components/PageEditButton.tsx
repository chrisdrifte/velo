import { Button, ButtonProps } from '@radix-ui/themes';

import { Link } from '@tanstack/react-router';
import { Pencil1Icon } from '@radix-ui/react-icons';

export type PageEditButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  pageId: string;
  withText?: boolean;
};

export function PageEditButton({
  pageId,
  withText = false,
  ...buttonProps
}: PageEditButtonProps) {
  return (
    <Link to="/page-edit/$pageId" params={{ pageId }}>
      <Button color="blue" {...buttonProps} aria-label="Edit" title="Edit">
        <Pencil1Icon />
        {withText && 'Edit Page'}
      </Button>
    </Link>
  );
}
