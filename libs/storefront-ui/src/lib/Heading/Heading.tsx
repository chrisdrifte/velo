import { Container } from '../Container/Container.js';
import clsx from 'clsx';

type HeadingProps = React.PropsWithChildren<{
  align?: 'left' | 'center';
}>;

export const Heading = ({ children, align = 'left' }: HeadingProps) => {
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
