import { ProductProps } from './Product';
import React from 'react';

type ProductContextProps = {
  imageUrl: string;
  heading: string;
  subheading: string;
  price: string;
  rrp?: string;
} & ProductProps;

export const ProductContext = React.createContext<ProductContextProps | null>(
  null,
);
