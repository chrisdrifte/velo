import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import { PageController } from '../page/page.controller';

@Module({
  imports: [],
  controllers: [AppController, PageController],
  providers: [AppService],
})
export class AppModule {}
