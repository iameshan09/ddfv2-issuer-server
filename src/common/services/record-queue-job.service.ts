import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ExecFlowQueueJob } from '../schemas/flow-execute-queue-jobs';
import { Model, Types } from 'mongoose';
import IExecFlowJob from '../interfaces/exec-flow-job-interface';
import { NotFoundException } from '../exceptions/http/not-found.exception';
import { MongoPlainJsObject } from '../types/mongoose.types';

@Injectable()
export class RecordQueueJobService {
  constructor(
    @InjectModel(ExecFlowQueueJob.name)
    private readonly excecFlowQjobModel: Model<ExecFlowQueueJob>,
  ) {}

  getNewExecFlowQJobRecord(dto: IExecFlowJob) {
    return new this.excecFlowQjobModel(dto);
  }

  async increaseFinishedJobByOne(id: Types.ObjectId, isSuccess: boolean) {
    return this.excecFlowQjobModel.findByIdAndUpdate(
      id,
      { $inc: { finished: 1, succeeded: isSuccess ? 1 : 0 } },
      { new: true },
    );
  }

  async isOngoingJob(userId: Types.ObjectId, wizardId: Types.ObjectId) {
    return this.excecFlowQjobModel.exists({
      userId,
      wizardId,
      $expr: { $lt: ['$finished', '$total'] },
    });
  }

  async getByUserAndWizardLatest(
    userId: Types.ObjectId,
    wizardId: Types.ObjectId,
  ) {
    return this.excecFlowQjobModel
      .findOne({ userId, wizardId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string | Types.ObjectId) {
    return this.excecFlowQjobModel.findById(id).exec();
  }

  async findByIdorThrow(id: string | Types.ObjectId) {
    const job = await this.findById(id);
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  isFinishedJob(jobRecord: MongoPlainJsObject<ExecFlowQueueJob>) {
    return jobRecord.finished === jobRecord.total;
  }

  async increaseEndorsementJobByOne(id: Types.ObjectId, isSuccess: boolean) {
    return this.excecFlowQjobModel.findByIdAndUpdate(
      id,
      {
        $inc: {
          finished_endorsements: 1,
          succeeded_endorsements: isSuccess ? 1 : 0,
        },
      },
      { new: true },
    );
  }

  isFinishedEndorsementJob(jobRecord: MongoPlainJsObject<ExecFlowQueueJob>) {
    return jobRecord.finished_endorsements === jobRecord.total;
  }
}
