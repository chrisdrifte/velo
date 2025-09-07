import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { LinkBreak2Icon } from '@radix-ui/react-icons';

export type UnlinkButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  label?: string;
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function UnlinkButton({
  label = 'Unlink',
  to,
  params,
  ...buttonProps
}: UnlinkButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button color="tomato" {...buttonProps} aria-label={label} title={label}>
        <LinkBreak2Icon />
      </Button>
    </Link>
  );
}
