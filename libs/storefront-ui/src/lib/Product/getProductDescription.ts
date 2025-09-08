import { ProductProps } from './Product';

/** Creates a product description by combining heading and subheading with a space */
export function getProductDescription({
  heading,
  subheading,
}: Pick<ProductProps, 'heading' | 'subheading'>) {
  return `${heading} ${subheading}`;
}
