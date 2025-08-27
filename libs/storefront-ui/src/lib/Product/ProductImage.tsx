import { getProductDescription } from './getProductDescription';
import { useProduct } from './useProduct';

export type ProductImageProps = {};

export function ProductImage() {
  const { imageUrl, heading, subheading } = useProduct();

  return (
    <div className="flex w-full aspect-[1/1] bg-slate-200 rounded overflow-hidden p-8">
      <img
        src={imageUrl}
        alt={getProductDescription({ heading, subheading })}
        className="size-full object-fit"
      />
    </div>
  );
}
