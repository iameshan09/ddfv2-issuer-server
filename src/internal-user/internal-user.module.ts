import { Module } from '@nestjs/common';
import { InternalUserService } from './internal-user.service';
import { InternalUserController } from './internal-user.controller';
import { BullModule } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';

@Module({
  imports: [BullModule.registerQueue({ name: SystemQueueEnum.MailerQ })],
  providers: [InternalUserService],
  controllers: [InternalUserController],
})
export class InternalUserModule {}
