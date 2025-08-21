import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import { PageRoutesModule } from '../page-routes/page-routes.module';
import { PagesModule } from '../pages/pages.module';
import { RedirectsModule } from '../redirects/redirects.module';

@Module({
  imports: [PagesModule, PageRoutesModule, RedirectsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
