import { Module } from '@nestjs/common';
import { PageRoute } from '../common/entities/page-route.entity';
import { PageRoutesController } from './page-routes.controller';
import { PageRoutesService } from './page-routes.service';
import { Redirect } from '../common/entities/redirect.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([PageRoute, Redirect])],
  providers: [PageRoutesService],
  controllers: [PageRoutesController],
  exports: [PageRoutesService],
})
export class PageRoutesModule {}
