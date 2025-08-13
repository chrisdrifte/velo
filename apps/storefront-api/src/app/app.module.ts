import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { PagesModule } from '../pages/pages.module';
import { SentryGlobalFilter } from '@sentry/nestjs/setup';
import { SentryModule } from '@sentry/nestjs/setup';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createEnv } from '@velo/helpers';
import { redisStore } from 'cache-manager-redis-store';

const env = createEnv<['REDIS_URL', 'REDIS_KEY_PREFIX']>(process.env);

@Module({
  imports: [
    SentryModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST ?? 'localhost',
      port: Number(process.env.POSTGRES_PORT) ?? 5432,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      autoLoadEntities: true,
      synchronize: false,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const url = env.required('REDIS_URL');
        const keyPrefix = env.required('REDIS_KEY_PREFIX');

        console.log({
          url,
          keyPrefix,
        });

        return {
          store: await redisStore({
            url,
            keyPrefix,
          }),
          ttl: 10 * 60, // 10 minutes
        };
      },
    }),
    PagesModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    AppService,
  ],
})
export class AppModule {}
