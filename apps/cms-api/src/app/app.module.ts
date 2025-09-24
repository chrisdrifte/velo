import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import { MenusModule } from '../menus/menus.module';
import { PageRoutesModule } from '../page-routes/page-routes.module';
import { PagesModule } from '../pages/pages.module';
import { RedirectsModule } from '../redirects/redirects.module';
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
    MenusModule,
    PagesModule,
    PageRoutesModule,
    RedirectsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
