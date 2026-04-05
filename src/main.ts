import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { setupCors, setupGobalValidation, setupRedisMicroservice } from './bootstrap/setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  setupCors(app);
  setupGobalValidation(app);
  setupRedisMicroservice(app, configService);

  app.setGlobalPrefix('api');

  await app.startAllMicroservices();
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  logger.log(`🚀 HTTP server running on http://localhost:${port}`);
  logger.log('📡 Redis microservice connected');
}
bootstrap().catch((err) => {
  const logger = new Logger('Bootstrap');
  logger.error('Error during application bootstrap', err);
  process.exit(1);
});

