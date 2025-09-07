import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { Pencil1Icon } from '@radix-ui/react-icons';

export type EditButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  label?: string;
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function EditButton({
  label = 'Edit',
  to,
  params,
  ...buttonProps
}: EditButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="blue" {...buttonProps} aria-label={label} title={label}>
        <Pencil1Icon />
      </Button>
    </Link>
  );
}
