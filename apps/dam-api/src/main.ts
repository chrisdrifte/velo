/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */
import 'reflect-metadata';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app/app.module';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { nodeEnv } from '@velo/env';
import packageJson from '../package.json';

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

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  if (nodeEnv('NODE_ENV') === 'development') {
    const config = new DocumentBuilder()
      .setTitle('Velo DAM API')
      .setVersion(packageJson.version)
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('/swagger', app, document);
  }

  const port = nodeEnv('PORT') || 4200;
  const host = nodeEnv('HOST') || '0.0.0.0';
  await app.listen(port, host);

  Logger.log(`🚀 Application is running on: http://${host}:${port}`);
}

bootstrap();
