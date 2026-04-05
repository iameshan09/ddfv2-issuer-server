import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MicroserviceOptions, RedisOptions, Transport } from "@nestjs/microservices";

export function setupCors(app: INestApplication) {
    app.enableCors({
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'x-action-token',
            'accept-language',
            'payload',
        ],
        exposedHeaders: ['payload']
    });
}

export function setupGobalValidation(app: INestApplication) {
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
}

export function setupRedisMicroservice(app: INestApplication, configService: ConfigService) {
    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.REDIS,
        options: {
            host: configService.get<string>('CORE_REDIS_HOST') || 'localhost',
            port: configService.get<number>('CORE_REDIS_PORT') || 6379,
            password: configService.get<string>('CORE_REDIS_PASSWORD') || undefined,
            retryStrategy: (times) => Math.min(times * 50, 2000)
        }
    })
}