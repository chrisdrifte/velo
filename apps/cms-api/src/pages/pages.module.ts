// rabbit client
import { RabbitClient, createRabbitClient } from '@velo/rabbitmq';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { Page } from '../common/entities/page.entity';
import { PagesController } from './pages.controller';
import { PagesService } from './pages.service';
import { TypeOrmModule } from '@nestjs/typeorm';

export const RABBIT_CLIENT = Symbol('RABBIT_CLIENT');

@Module({
  imports: [SentryModule.forRoot(), TypeOrmModule.forFeature([Page])],
  controllers: [PagesController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    {
      provide: RABBIT_CLIENT,
      useFactory: async (): Promise<RabbitClient> => {
        const url = process.env.RABBITMQ_URL;
        if (!url) {
          throw new Error('RABBITMQ_URL is not set');
        }
        // Ensure exchange exists
        return createRabbitClient(url, {
          exchange: 'cms.events',
          type: 'topic',
          durable: true,
        });
      },
    },
    PagesService,
  ],
  exports: [PagesService, RABBIT_CLIENT],
})
export class PagesModule {}
