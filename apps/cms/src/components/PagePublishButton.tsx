import { Button, ButtonProps, Spinner } from '@radix-ui/themes';
import { ExclamationTriangleIcon, RocketIcon } from '@radix-ui/react-icons';
import { Link, LinkProps } from '@tanstack/react-router';

export type PagePublishButtonProps = Omit<
  ButtonProps,
  'color' | 'aria-label' | 'title'
> & {
  to?: LinkProps['to'];
  params?: LinkProps['params'];
  state: 'none' | 'publishing' | 'published' | 'error';
};

export function PagePublishButton({
  to,
  params,
  state,
  ...buttonProps
}: PagePublishButtonProps) {
  type DynamicProps = {
    color: ButtonProps['color'];
    icon: React.ReactNode;
    text: string;
  };

  const getDynamicProps = (): DynamicProps => {
    switch (state) {
      default:
        return {
          color: 'purple',
          icon: <RocketIcon />,
          text: 'Publish',
        };

      case 'publishing':
        return { color: 'purple', icon: <Spinner />, text: 'Publishing...' };

      case 'published':
        return {
          color: 'purple',
          icon: <RocketIcon />,
          text: 'Republish',
        };

      case 'error':
        return {
          color: 'orange',
          icon: <ExclamationTriangleIcon />,
          text: 'Failed! Try again?',
        };
    }
  };

  const dynamicProps = getDynamicProps();

  return (
    <Link to={to} params={params}>
      <Button
        color={dynamicProps.color}
        {...buttonProps}
        aria-label="Publish"
        title="Publish"
      >
        {dynamicProps.icon}
        {dynamicProps.text}
      </Button>
    </Link>
  );
}
