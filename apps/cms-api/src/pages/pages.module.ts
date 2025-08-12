import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { Page } from '../common/entities/page.entity';
import { PagesController } from './pages.controller';
import { PagesService } from './pages.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [SentryModule.forRoot(), TypeOrmModule.forFeature([Page])],
  controllers: [PagesController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    PagesService,
  ],
  exports: [PagesService],
})
export class PagesModule {}
