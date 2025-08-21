import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import { ProductGroupsModule } from '../product-groups/product-groups.module';
import { ProductsModule } from '../products/products.module';
import { SellablesModule } from '../sellables/sellables.module';
import { ShippingZonesModule } from '../shipping-zones/shipping-zones.module';
import { TaxGroupsModule } from '../tax-groups/tax-groups.module';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      autoLoadEntities: true,
      synchronize: false,
    }),
    ProductsModule,
    ProductGroupsModule,
    SellablesModule,
    ShippingZonesModule,
    TaxGroupsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
