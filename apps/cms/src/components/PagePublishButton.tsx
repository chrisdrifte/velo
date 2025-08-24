import { Button, ButtonProps } from '@radix-ui/themes';
import { Link, LinkProps } from '@tanstack/react-router';

import { RocketIcon } from '@radix-ui/react-icons';

export type PagePublishButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
};

export function PagePublishButton({
  to,
  params,
  ...buttonProps
}: PagePublishButtonProps) {
  return (
    <Link to={to} params={params}>
      <Button
        color="purple"
        {...buttonProps}
        aria-label="Publish"
        title="Publish"
      >
        <RocketIcon />
        Go live
      </Button>
    </Link>
  );
}
