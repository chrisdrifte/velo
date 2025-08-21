import { Module } from '@nestjs/common';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { TaxGroupsController } from './tax-groups.controller';
import { TaxGroupsService } from './tax-groups.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([TaxGroup])],
  controllers: [TaxGroupsController],
  providers: [TaxGroupsService],
  exports: [TaxGroupsService],
})
export class TaxGroupsModule {}
