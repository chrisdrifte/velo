import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Availability } from '../common/entities/availability.entity';
import { Module } from '@nestjs/common';
import { Price } from '../common/entities/price.entity';
import { Sellable } from '../common/entities/sellable.entity';
import { SellablesController } from './sellables.controller';
import { SellablesService } from './sellables.service';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    SentryModule.forRoot(),
    TypeOrmModule.forFeature([Sellable, Price, Availability, ShippingZone]),
  ],
  controllers: [SellablesController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    SellablesService,
  ],
  exports: [SellablesService],
})
export class SellablesModule {}
