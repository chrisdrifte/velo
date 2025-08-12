import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { Product } from '../common/entities/products.entity';
import { ProductGroup } from '../common/entities/product-group.entity';
import { ProductGroupItem } from '../common/entities/product-group-item.entity';
import { ProductGroupsController } from './product-groups.controller';
import { ProductGroupsService } from './product-groups.service';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    SentryModule.forRoot(),
    TypeOrmModule.forFeature([
      ProductGroup,
      ProductGroupItem,
      Product,
      TaxGroup,
      ShippingZone,
    ]),
  ],
  controllers: [ProductGroupsController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    ProductGroupsService,
  ],
  exports: [ProductGroupsService],
})
export class ProductGroupsModule {}
