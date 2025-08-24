import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { LinkBreak2Icon } from '@radix-ui/react-icons';

export type UnlinkButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function UnlinkButton({
  to,
  params,
  ...buttonProps
}: UnlinkButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button
        color="tomato"
        {...buttonProps}
        aria-label="Unlink"
        title="Unlink"
      >
        <LinkBreak2Icon />
      </Button>
    </Link>
  );
}
