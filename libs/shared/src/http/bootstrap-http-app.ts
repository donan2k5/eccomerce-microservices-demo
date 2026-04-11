import { ValidationPipe, type Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { ApiExceptionFilter } from './api-exception.filter';

export async function bootstrapHttpApp(moduleClass: Type<unknown>, port: number): Promise<void> {
  const app = await NestFactory.create(moduleClass, {
    cors: true
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true
      }
    })
  );
  app.useGlobalFilters(new ApiExceptionFilter());

  await app.listen(port);
}
