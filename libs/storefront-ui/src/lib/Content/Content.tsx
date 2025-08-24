export const Content = ({ children }: React.PropsWithChildren) => {
  return (
    <section className="bg-white text-gray-900 min-h-[50vh] py-4">
      {children}
    </section>
  );
};
