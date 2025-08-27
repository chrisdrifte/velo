type SectionProps = React.PropsWithChildren;

export const Section = ({ children }: SectionProps) => {
  return <section className="my-12">{children}</section>;
};
