import { Logger, Module } from '@nestjs/common';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Page } from '../common/entities/page.entity';
import { PageRoute } from '../common/entities/page-route.entity';
import { PagesController } from './pages.controller';
import { PagesService } from './pages.service';
import { RABBIT_CLIENT } from './rabbit.tokens';
// rabbit client
import { RabbitClient } from '@velo/rabbitmq';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    SentryModule.forRoot(),
    TypeOrmModule.forFeature([Page, PageRoute]),
  ],
  controllers: [PagesController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    {
      provide: RABBIT_CLIENT,
      useFactory: (): RabbitClient => {
        const url = process.env.RABBITMQ_URL;
        if (!url) throw new Error('RABBITMQ_URL is not set');
        const client = new RabbitClient(url);

        // kick off a background connect with simple backoff, but do NOT await
        const log = new Logger('RabbitClient');
        (async function connectWithRetry(retries = 0) {
          try {
            await client.connect();
            await client.assertExchange({
              exchange: 'cms.events',
              type: 'topic',
              durable: true,
            });
            log.log('RabbitMQ connected');
          } catch (err) {
            const delay = Math.min(1000 * 2 ** retries, 15000);
            log.warn(
              `RabbitMQ connect failed: ${String(err)}. Retrying in ${delay}ms`
            );
            setTimeout(() => connectWithRetry(retries + 1), delay);
          }
        })();

        return client; // consumer code can still call publish; the client queues work until connected
      },
    },
    PagesService,
  ],
  exports: [PagesService, RABBIT_CLIENT],
})
export class PagesModule {}
