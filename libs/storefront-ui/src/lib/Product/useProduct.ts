import { ProductContext } from './ProductContext';
import React from 'react';

export function useProduct() {
  const context = React.useContext(ProductContext);

  if (!context) {
    throw new Error('useProduct must be used within a <Product />');
  }

  return context;
}
