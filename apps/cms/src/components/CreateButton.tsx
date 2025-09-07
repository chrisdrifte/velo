import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { PlusIcon } from '@radix-ui/react-icons';

export type CreateButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  label?: string;
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function CreateButton({
  label = 'Create',
  to,
  params,
  ...buttonProps
}: CreateButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="green" aria-label={label} title={label} {...buttonProps}>
        <PlusIcon />
      </Button>
    </Link>
  );
}
