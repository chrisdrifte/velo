import { Container } from '../Container/Container.js';
import clsx from 'clsx';

export type TaglineProps = {
  align?: 'left' | 'center';
};

export const Tagline = ({
  children,
  align = 'left',
}: React.PropsWithChildren<TaglineProps>) => {
  return (
    <Container>
      <h2
        className={clsx('font-bold text-xl', {
          'text-left': align === 'left',
          'text-center': align === 'center',
        })}
      >
        {children}
      </h2>
    </Container>
  );
};
