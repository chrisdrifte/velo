export type ProductContentProps = {};

export function ProductContent({
  children,
}: React.PropsWithChildren<ProductContentProps>) {
  return <div className="flex flex-col gap-4">{children}</div>;
}
