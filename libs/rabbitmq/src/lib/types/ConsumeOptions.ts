export type ConsumeOptions = {
  prefetch?: number; // default 10
  noAck?: boolean; // default false (we manage ack)
  consumerTag?: string;
};
