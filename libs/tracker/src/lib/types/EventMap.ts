import { PageView } from '../events/pageView.js';
import { ProductClick } from '../events/productClick.js';

export type EventMap = {
  pageView: PageView;
  productClick: ProductClick;
};
