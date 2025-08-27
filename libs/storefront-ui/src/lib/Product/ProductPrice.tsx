import { useProduct } from './useProduct';

export type ProductPriceProps = {};

export function ProductPrice() {
  const { price, rrp } = useProduct();

  return (
    <hgroup className="px-2">
      {!!rrp && (
        <div className="uppercase text-md ">
          <span className="line-through">{rrp}</span> RRP
        </div>
      )}
      <div className="text-2xl text-red-500 font-bold">{price}*</div>
    </hgroup>
  );
}
