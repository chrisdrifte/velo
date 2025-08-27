import { Container } from '../Container/Container.js';

type TaglineProps = React.PropsWithChildren;

export const Tagline = ({ children }: TaglineProps) => {
  return (
    <Container>
      <h2 className="font-bold text-2xl">{children}</h2>
    </Container>
  );
};
