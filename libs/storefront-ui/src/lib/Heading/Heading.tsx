import { Container } from '../Container/Container';

type HeadingProps = React.PropsWithChildren;

export const Heading = ({ children }: HeadingProps) => {
  return (
    <Container>
      <h1 className="font-bold text-2xl">{children}</h1>
    </Container>
  );
};
