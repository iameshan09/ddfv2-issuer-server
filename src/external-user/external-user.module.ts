import { Module } from '@nestjs/common';
import { ExternalUserService } from './external-user.service';
import { ExternalUserController } from './external-user.controller';
import { ExternalUserSubscriber } from './external-user.subscriber';

@Module({
  providers: [ExternalUserService],
  controllers: [ExternalUserController, ExternalUserSubscriber]
})
export class ExternalUserModule { }
