import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { PlusIcon } from '@radix-ui/react-icons';

export type CreateButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function CreateButton({
  to,
  params,
  ...buttonProps
}: CreateButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="green" aria-label="New" title="New" {...buttonProps}>
        <PlusIcon />
      </Button>
    </Link>
  );
}
