import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { TaxGroupsController } from './tax-groups.controller';
import { TaxGroupsService } from './tax-groups.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [SentryModule.forRoot(), TypeOrmModule.forFeature([TaxGroup])],
  controllers: [TaxGroupsController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    TaxGroupsService,
  ],
  exports: [TaxGroupsService],
})
export class TaxGroupsModule {}
