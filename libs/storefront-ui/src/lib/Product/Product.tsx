import { ProductContext } from './ProductContext';

export type ProductProps = {
  imageUrl: string;
  heading: string;
  subheading: string;
  price: string;
  rrp?: string;
};

export function Product({
  children,
  ...productProps
}: React.PropsWithChildren<ProductProps>) {
  return (
    <ProductContext.Provider value={productProps}>
      <div className="size-full p-4 border-1 border-transparent rounded-md overflow-hidden hover:border-slate-300 transition-colors duration-500 flex flex-col justify-between">
        {children}
      </div>
    </ProductContext.Provider>
  );
}
