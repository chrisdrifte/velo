type HeadingBlockProps = React.PropsWithChildren;

export const HeadingBlock = ({ children }: HeadingBlockProps) => {
  return <h1 className="font-bold">{children}</h1>;
};
