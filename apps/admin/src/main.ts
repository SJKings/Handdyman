import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn', 'log'] });
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.useBodyParser('json', { limit: '200kb' });
  await app.listen(Number(process.env.PORT) || 3001);
}

bootstrap();
