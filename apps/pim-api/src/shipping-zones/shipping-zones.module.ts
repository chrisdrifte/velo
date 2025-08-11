import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { ShippingZonesController } from './shipping-zones.controller';
import { ShippingZonesService } from './shipping-zones.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [SentryModule.forRoot(), TypeOrmModule.forFeature([ShippingZone])],
  controllers: [ShippingZonesController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    ShippingZonesService,
  ],
  exports: [ShippingZonesService],
})
export class ShippingZonesModule {}
