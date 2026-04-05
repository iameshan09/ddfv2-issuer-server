import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModuleAsyncOptions, ClientsModuleOptions, Transport } from '@nestjs/microservices';
import { SERVICE } from 'src/common/constants/services';

export const asyncClientsConfig: ClientsModuleAsyncOptions = [
    {
        name: SERVICE.PLATFROM,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
            transport: Transport.REDIS,
            options: {
                host: configService.get<string>('CORE_REDIS_HOST') || 'localhost',
                port: configService.get<number>('CORE_REDIS_PORT') || 6379,
                password: configService.get<string>('CORE_REDIS_PASSWORD') || undefined,
                retryStrategy: (times) => Math.min(times * 50, 2000)
            },
        }),
    }
]