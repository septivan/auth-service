import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as dotenv from 'dotenv';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalFilters(new HttpExceptionFilter());

  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: 'POST,OPTIONS',
    allowedHeaders: 'Content-Type, Authorization',
  })

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Auth service listening on ${port}`);
}

bootstrap();
