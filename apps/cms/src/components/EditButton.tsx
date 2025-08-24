import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { Pencil1Icon } from '@radix-ui/react-icons';

export type EditButtonProps = Omit<ButtonProps, 'color'> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function EditButton({ to, params, ...buttonProps }: EditButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="blue" {...buttonProps}>
        <Pencil1Icon />
        Edit
      </Button>
    </Link>
  );
}
