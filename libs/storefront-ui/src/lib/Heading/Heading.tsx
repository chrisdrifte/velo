import { Container } from '../Container/Container.js';
import clsx from 'clsx';

export type HeadingProps = {
  align?: 'left' | 'center';
  uppercase?: boolean;
};

export const Heading = ({
  children,
  align = 'left',
  uppercase = false,
}: React.PropsWithChildren<HeadingProps>) => {
  return (
    <Container>
      <h1
        className={clsx('font-bold text-2xl mb-4', {
          'text-left': align === 'left',
          'text-center': align === 'center',
          uppercase: uppercase,
        })}
      >
        {children}
      </h1>
    </Container>
  );
};
