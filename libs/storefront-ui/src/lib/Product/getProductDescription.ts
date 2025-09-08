import { ProductProps } from './Product';

/** Creates a product description by combining heading and subheading, eliminating extra whitespace */
export function getProductDescription({
  heading,
  subheading,
}: Pick<ProductProps, 'heading' | 'subheading'>) {
  const trimmedHeading = heading?.trim() ?? '';
  const trimmedSubheading = subheading?.trim() ?? '';
  
  if (!trimmedHeading && !trimmedSubheading) {
    return '';
  }
  
  if (!trimmedHeading) {
    return trimmedSubheading;
  }
  
  if (!trimmedSubheading) {
    return trimmedHeading;
  }
  
  return `${trimmedHeading} ${trimmedSubheading}`;
}
