import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { Product } from './products.entity';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [SentryModule.forRoot(), TypeOrmModule.forFeature([Product])],
  controllers: [ProductsController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    ProductsService,
  ],
  exports: [ProductsService],
})
export class ProductsModule {}
