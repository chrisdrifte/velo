export type QueueOptions = {
  durable?: boolean; // default true
  deadLetterExchange?: string;
  deadLetterRoutingKey?: string;
  messageTtl?: number;
  maxPriority?: number;
};
