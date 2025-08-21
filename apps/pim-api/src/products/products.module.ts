import { Module } from '@nestjs/common';
import { Product } from '../common/entities/product.entity';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { TaxGroup } from '../common/entities/tax-group.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Product, TaxGroup, ShippingZone])],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
