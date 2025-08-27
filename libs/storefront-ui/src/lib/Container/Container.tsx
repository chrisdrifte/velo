export const Container = ({ children }: React.PropsWithChildren) => {
  return (
    <section className="w-full flex justify-center">
      <div className="max-w-365 px-4 w-full">{children}</div>
    </section>
  );
};
