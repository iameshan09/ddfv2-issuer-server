import { Module } from '@nestjs/common';
import { DocService } from './doc.service';
import { DocController } from './doc.controller';
import DocProcessor from './doc.processor';
import { BullModule } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';

@Module({
  imports: [BullModule.registerQueueAsync({ name: SystemQueueEnum.DocQ })],
  controllers: [DocController],
  providers: [DocService, DocProcessor],
})
export class DocModule {}
