import { Processor, Process } from '@nestjs/bull';
import SystemQueueEnum from '../enums/system.queues.enum';
import { MailerService } from '@nestjs-modules/mailer';
import { WinstonLoggerService } from '../services/winston-logger.service';
import { Job } from 'bullmq';
import { TMailerContext, TMailerQueueJob } from '../types/queue.types';
import { DefaultSenders } from '../enums/default.senders.enum';

@Processor(SystemQueueEnum.MailerQ)
export default class MailerProcessor {
  constructor(
    private readonly service: MailerService,
    private readonly logger: WinstonLoggerService,
  ) {}

  @Process()
  async send(job: Job<TMailerQueueJob['data']>) {
    try {
      const { to, subject, template, context } = job.data;
      const ctx = {
        to,
        subject,
        template,
        context: {
          ...context,
          year: new Date().getFullYear(),
          from: DefaultSenders.System,
        },
      };
      await this.service.sendMail(ctx);
      this.logger.log(`Mail sent to ${to} with subject "${subject}"`);
    } catch (err) {
      this.logger.error(`Failed to send mail: ${err?.message || err}`);
    }
  }
}
