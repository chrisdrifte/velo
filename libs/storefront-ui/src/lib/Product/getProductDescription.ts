import { ProductProps } from './Product';

export function getProductDescription({
  heading,
  subheading,
}: Pick<ProductProps, 'heading' | 'subheading'>) {
  return `${heading} ${subheading}`;
}
