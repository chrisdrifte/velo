/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */
import './instrument'; // must come first
import 'reflect-metadata';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app/app.module';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import packageJson from '../package.json';
import path from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowList: string[] = [];

  app.enableCors({
    origin: (
      origin: string,
      cb: (err: Error | null, result?: boolean) => void
    ) => {
      if (!origin) {
        return cb(null, true);
      }

      if (allowList.includes(origin) || origin.endsWith('.localhost')) {
        return cb(null, true);
      }

      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Accept',
      'Authorization',
      'Content-Type',
      'Origin',
      'X-Requested-With',
    ],
    exposedHeaders: ['Content-Length', 'Content-Type'],
    maxAge: 86400,
  });

  const globalPrefix = process.env.BASE_PATH ?? '';

  app.setGlobalPrefix(globalPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  if (process.env.NODE_ENV === 'development') {
    const config = new DocumentBuilder()
      .setTitle('Velo CMS API')
      .setVersion(packageJson.version)
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(path.join(globalPrefix, './swagger'), app, document);
  }

  const port = process.env.PORT || 4200;
  const host = process.env.HOST || '0.0.0.0';
  await app.listen(port, host);

  Logger.log(
    `🚀 Application is running on: http://${host}:${port}${globalPrefix}`
  );
}

bootstrap();
