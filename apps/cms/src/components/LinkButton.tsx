import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { Link2Icon } from '@radix-ui/react-icons';

export type LinkButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  label?: string;
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function LinkButton({
  label = 'Link',
  to,
  params,
  ...buttonProps
}: LinkButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="tomato" {...buttonProps} aria-label={label} title={label}>
        <Link2Icon />
      </Button>
    </Link>
  );
}
