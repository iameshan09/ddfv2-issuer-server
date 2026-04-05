import { Process, Processor } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';
import { DocService } from './doc.service';
import { Job } from 'bull';
import {
  CommonDocJobData,
  DocQJobData,
  EndorsementJobData,
  ExecuteFlowJobData,
  ManualCompleteJobData,
} from './types/doc.processor.type';
import DocQJobType from 'src/common/enums/doc-q-job-type.enum';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';

@Processor(SystemQueueEnum.DocQ)
class DocProcessor {
  constructor(
    private readonly service: DocService,
    private readonly logger: WinstonLoggerService,
  ) {}

  @Process()
  async send(job: Job<DocQJobData<any>>) {
    this.logger.log(`processing job ${job.id}`);
    try {
      switch (job.data.type) {
        case DocQJobType.ENDORSEMENT:
          const jobData = job.data as EndorsementJobData;
          await this.service.executeEndorsementJob(jobData);
          break;
        case DocQJobType.BACKUP:
          const backupJobData = job.data as CommonDocJobData;
          await this.service.backup(backupJobData.docId);
          break;
        case DocQJobType.EXECUTE_FLOW_STEP:
          const execFlowJobData = job.data as ExecuteFlowJobData;
          await this.service.executeExecFlowStepJob(execFlowJobData);
          break;
        case DocQJobType.EXECUTE_FINAL_REVIEW:
          const finalReviewJobData = job.data as ManualCompleteJobData;
          await this.service.executeFinalReviewJob(finalReviewJobData);
          break;
      }
      this.logger.log(`${job.data.type} job ${job.id} processed successfully`);
    } catch (error) {
      this.logger.error(
        `error processing ${job.data.type} job ${job.id}: ${error?.message}`,
      );
    }
  }
}
export default DocProcessor;
