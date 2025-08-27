import { Container } from '../Container/Container.js';
import clsx from 'clsx';

type TaglineProps = React.PropsWithChildren<{
  align?: 'left' | 'center';
}>;

export const Tagline = ({ children, align = 'left' }: TaglineProps) => {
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
