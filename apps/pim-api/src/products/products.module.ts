import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { Product } from '../common/entities/products.entity';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    SentryModule.forRoot(),
    TypeOrmModule.forFeature([Product, TaxGroup, ShippingZone]),
  ],
  controllers: [ProductsController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    ProductsService,
  ],
  exports: [ProductsService],
})
export class ProductsModule {}
