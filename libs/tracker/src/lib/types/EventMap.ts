import { PageView } from '../events/pageView.js';
import { ProductView } from '../events/productView.js';

export type EventMap = {
  pageView: PageView;
  productView: ProductView;
};
