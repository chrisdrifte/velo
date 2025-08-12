import { Module } from '@nestjs/common';
import { PageRoute } from '../common/entities/page-route.entity';
import { Redirect } from '../common/entities/redirect.entity';
import { RedirectsController } from './redirects.controller';
import { RedirectsService } from './redirects.service';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Redirect, PageRoute])],
  providers: [RedirectsService],
  controllers: [RedirectsController],
  exports: [RedirectsService],
})
export class RedirectsModule {}
