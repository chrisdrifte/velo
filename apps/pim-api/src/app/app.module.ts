import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import { ProductGroupsModule } from '../product-groups/product-groups.module';
import { ProductsModule } from '../products/products.module';
import { SellablesModule } from '../sellables/sellables.module';
import { ShippingZonesModule } from '../shipping-zones/shipping-zones.module';
import { TaxGroupsModule } from '../tax-groups/tax-groups.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { nodeEnv } from '@velo/env';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: nodeEnv('POSTGRES_HOST'),
      port: nodeEnv('POSTGRES_PORT'),
      username: nodeEnv('POSTGRES_USER'),
      password: nodeEnv('POSTGRES_PASSWORD_SECRET'),
      database: nodeEnv('POSTGRES_DB'),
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
