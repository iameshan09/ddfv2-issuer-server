import { BullModuleOptions, SharedBullAsyncConfiguration } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';

const asyncBullConfig: SharedBullAsyncConfiguration = {
  imports: [ConfigModule],
  useFactory: async (
    configService: ConfigService,
  ): Promise<BullModuleOptions> => {
    if (configService.get<string>('NODE_ENV') === 'LOCAL') {
      return {
        redis: {
          enableOfflineQueue: true,
        },
      };
    }
    if (configService.get<string>('NODE_ENV') === 'DEV') {
      return {
        redis: {
          host: configService.get<string>('CORE_REDIS_HOST'),
          port: configService.get<number>('CORE_REDIS_PORT'),
          enableOfflineQueue: true,
        }
      }
    }
    const redis = {
      host: configService.get<string>('CORE_REDIS_HOST'),
      port: configService.get<number>('CORE_REDIS_PORT'),
      password: configService.get<string>('CORE_REDIS_PASSWORD'),
      enableOfflineQueue: true,
    };

    return { redis };
  },
  inject: [ConfigService],
};

export { asyncBullConfig };
