import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import SystemQueueEnum from '../enums/system.queues.enum';
import NotificationService from '../services/notification.service';
import { TNotificationQueueJobData } from '../interfaces/notification-queue.interfaces';
import {
  FcmNotificationBody,
  NotificationBody,
} from '../interfaces/notification.interfaces';
import NotificationQueueJobDataType from '../enums/notification-queue-job-data-type.enum';
import { WinstonLoggerService } from '../services/winston-logger.service';
import { PublisherService } from '../services/publisher.service';
import { EventPatterns } from '../enums/event-patterns.enum';

@Processor(SystemQueueEnum.NotificationQ)
export default class NotificationProcessor {
  constructor(
    private readonly service: NotificationService,
    private readonly logger: WinstonLoggerService,
    private readonly publisherService: PublisherService,
  ) { }

  @Process()
  async send(job: Job<TNotificationQueueJobData>) {
    try {
      this.logger.log(`${SystemQueueEnum.NotificationQ} calling`);
      const { jobType } = job.data;
      if (jobType === NotificationQueueJobDataType.STORE) {
        await this.service.store(job.data.body as NotificationBody);
      } else if (jobType === NotificationQueueJobDataType.SEND) {
        await this.service.send(job.data.body as FcmNotificationBody);
      } else if (jobType === NotificationQueueJobDataType.EXT_EVENT) {
        this.publisherService.publishEvent<NotificationBody>(
          EventPatterns.SYSTEM_NOTIFICATION_SEND_STORE,
          job.data.body as NotificationBody,
        );
      }
    } catch (error) {
      this.logger.error(`${SystemQueueEnum.NotificationQ} error:`, error);
    }
  }
}
