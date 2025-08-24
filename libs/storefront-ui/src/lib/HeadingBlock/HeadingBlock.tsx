import { Container } from '../Container/Container';

type HeadingBlockProps = React.PropsWithChildren;

export const HeadingBlock = ({ children }: HeadingBlockProps) => {
  return (
    <Container>
      <h1 className="font-bold text-2xl">{children}</h1>
    </Container>
  );
};
