import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CacheModule } from '@nestjs/cache-manager';
import { MenusModule } from '../menus/menus.module';
import { Module } from '@nestjs/common';
import { PagesModule } from '../pages/pages.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { nodeEnv } from '@velo/env';
import { redisStore } from 'cache-manager-redis-store';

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
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const url = nodeEnv('REDIS_URL');
        const keyPrefix = nodeEnv('STOREFRONT_API');

        return {
          store: await redisStore({
            url,
            keyPrefix,
          }),
          ttl: 10 * 60, // 10 minutes
        };
      },
    }),
    MenusModule,
    PagesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
