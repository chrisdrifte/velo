import {
  connect,
  type Channel,
  type ConfirmChannel,
  type ChannelModel,
  type Replies,
  type ConsumeMessage,
} from 'amqplib';

import type { Topology } from '../types/Topology.js';
import type { PublishOptions } from '../types/PublishOptions.js';
import type { ConsumeOptions } from '../types/ConsumeOptions.js';
import type { QueueOptions } from '../types/QueueOptions.js';
import type { Binding } from '../types/Binding.js';
import { toBuffer } from '../helpers/toBuffer.js';

export class RabbitClient {
  private readonly url: string;
  private connection?: ChannelModel;
  private pubChannel?: ConfirmChannel;
  private subChannel?: Channel;

  constructor(url: string) {
    if (!url) throw new Error('RabbitClient requires a URL');
    this.url = url;
  }

  async connect(): Promise<void> {
    if (this.connection) return;
    this.connection = await connect(this.url);
    this.connection.on('close', () => {
      this.connection = undefined;
      this.pubChannel = undefined;
      this.subChannel = undefined;
    });
  }

  private async getPubChannel(): Promise<ConfirmChannel> {
    if (!this.connection) await this.connect();
    if (this.pubChannel) return this.pubChannel;
    const ch = await this.connection!.createConfirmChannel();
    await ch.prefetch(50, false);
    this.pubChannel = ch;
    return ch;
  }

  private async getSubChannel(): Promise<Channel> {
    if (!this.connection) await this.connect();
    if (this.subChannel) return this.subChannel;
    const ch = await this.connection!.createChannel();
    this.subChannel = ch;
    return ch;
  }

  async assertExchange(topology: Topology): Promise<Replies.AssertExchange> {
    const ch = await this.getPubChannel();
    const durable = topology.durable ?? true;
    return ch.assertExchange(topology.exchange, topology.type, { durable });
  }

  async assertQueueAndBind(
    queue: string,
    exchange: string,
    bindings: Binding[],
    options: QueueOptions = {},
  ): Promise<void> {
    const ch = await this.getSubChannel();
    const durable = options.durable ?? true;

    const args: Record<string, unknown> = {};
    if (options.deadLetterExchange !== undefined)
      args['x-dead-letter-exchange'] = options.deadLetterExchange;
    if (options.deadLetterRoutingKey !== undefined)
      args['x-dead-letter-routing-key'] = options.deadLetterRoutingKey;
    if (typeof options.messageTtl === 'number')
      args['x-message-ttl'] = options.messageTtl;
    if (typeof options.maxPriority === 'number')
      args['x-max-priority'] = options.maxPriority;

    await ch.assertQueue(queue, { durable, arguments: args });
    for (const b of bindings) await ch.bindQueue(queue, exchange, b.routingKey);
  }

  async publishJson(
    exchange: string,
    routingKey: string,
    payload: unknown,
    opts: PublishOptions = {},
  ): Promise<void> {
    const ch = await this.getPubChannel();
    const persistent = opts.persistent ?? true;
    const contentType = opts.contentType ?? 'application/json';
    ch.publish(exchange, routingKey, toBuffer(payload), {
      persistent,
      contentType,
      headers: opts.headers,
      expiration: opts.expiration,
      messageId: opts.messageId,
    });
    await ch.waitForConfirms();
  }

  async consume(
    queue: string,
    handler: (msg: {
      body: unknown;
      raw: ConsumeMessage;
      ack: () => void;
      nack: (requeue?: boolean) => void;
    }) => Promise<void> | void,
    options: ConsumeOptions = {},
  ): Promise<string> {
    const ch = await this.getSubChannel();
    await ch.prefetch(options.prefetch ?? 10);
    const res = await ch.consume(
      queue,
      async (m) => {
        if (!m) return;
        const ack = () => ch.ack(m);
        const nack = (requeue = false) => ch.nack(m, false, requeue);

        let body: unknown = m.content;
        try {
          if (m.properties.contentType === 'application/json') {
            body = JSON.parse(m.content.toString('utf8'));
          }
        } catch {
          // do nothing
        }

        try {
          await handler({ body, raw: m, ack, nack });
        } catch {
          nack(false);
        }
      },
      { noAck: options.noAck ?? false, consumerTag: options.consumerTag },
    );
    return res.consumerTag!;
  }

  async close(): Promise<void> {
    await Promise.allSettled([
      this.pubChannel?.close(),
      this.subChannel?.close(),
    ]);
    await this.connection?.close();
    this.pubChannel = undefined;
    this.subChannel = undefined;
    this.connection = undefined;
  }
}
