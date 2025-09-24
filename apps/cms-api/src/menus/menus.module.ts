import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Menu } from '../common/entities/menu.entity';
import { MenusController } from './menus.controller';
import { MenusService } from './menus.service';
import { RABBIT_CLIENT } from '../pages/rabbit.tokens';
import { RabbitClient } from '@velo/rabbitmq';
import { nodeEnv } from '@velo/env';

@Module({
  imports: [TypeOrmModule.forFeature([Menu])],
  controllers: [MenusController],
  providers: [
    {
      provide: RABBIT_CLIENT,
      useFactory: (): RabbitClient => {
        const url = nodeEnv('RABBITMQ_URL_SECRET');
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
              `RabbitMQ connect failed: ${String(err)}. Retrying in ${delay}ms`,
            );
            setTimeout(() => connectWithRetry(retries + 1), delay);
          }
        })();

        return client; // consumer code can still call publish; the client queues work until connected
      },
    },
    MenusService,
  ],
  exports: [MenusService, RABBIT_CLIENT],
})
export class MenusModule {}