import { Button, ButtonProps } from '@radix-ui/themes';

import { Link } from '@tanstack/react-router';
import { Pencil1Icon } from '@radix-ui/react-icons';

export type PageEditButtonProps = Omit<ButtonProps, 'color'> & {
  pageId: string;
};

export function PageEditButton({
  pageId,
  ...buttonProps
}: PageEditButtonProps) {
  return (
    <Link to="/page-preview/$pageId" params={{ pageId }}>
      <Button color="blue" {...buttonProps}>
        <Pencil1Icon />
        Edit
      </Button>
    </Link>
  );
}
