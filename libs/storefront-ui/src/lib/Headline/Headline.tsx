import { Container } from '../Container/Container.js';

type HeadlineProps = React.PropsWithChildren;

export const Headline = ({ children }: HeadlineProps) => {
  return (
    <Container>
      <h1 className="font-bold text-2xl">{children}</h1>
    </Container>
  );
};
