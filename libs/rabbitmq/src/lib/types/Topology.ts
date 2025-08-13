import { ExchangeType } from './ExchangeType.js';

export type Topology = {
  exchange: string;
  type: ExchangeType;
  durable?: boolean;
};
