export const Container = ({ children }: React.PropsWithChildren) => {
  return (
    <section className="w-full flex justify-center py-4">
      <div className="max-w-300 px-4 w-full">{children}</div>
    </section>
  );
};
