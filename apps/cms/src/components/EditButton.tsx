import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { Pencil1Icon } from '@radix-ui/react-icons';

export type EditButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function EditButton({ to, params, ...buttonProps }: EditButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="blue" {...buttonProps} aria-label="Edit" title="Edit">
        <Pencil1Icon />
      </Button>
    </Link>
  );
}
