import { Container } from '../Container/Container.js';
import clsx from 'clsx';

type HeadlineProps = React.PropsWithChildren<{
  align?: 'left' | 'center';
}>;

export const Headline = ({ children, align = 'left' }: HeadlineProps) => {
  return (
    <Container>
      <h1
        className={clsx('font-bold text-2xl', {
          'text-left': align === 'left',
          'text-center': align === 'center',
        })}
      >
        {children}
      </h1>
    </Container>
  );
};
