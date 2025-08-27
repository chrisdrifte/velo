import { useProduct } from './useProduct';

export type ProductNameProps = {};

export function ProductName() {
  const { heading, subheading } = useProduct();

  return (
    <hgroup className="px-2">
      <h3 className="uppercase text-lg font-bold">{heading}</h3>
      <h4 className="text-lg">{subheading}</h4>
    </hgroup>
  );
}
