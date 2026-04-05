import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ExecFlowQueueJob } from '../schemas/flow-execute-queue-jobs';
import { Model, Types } from 'mongoose';
import { NotFoundException } from '../exceptions/http/not-found.exception';
import { MongoPlainJsObject } from '../types/mongoose.types';
import { EdocQueueJobGroup } from '../schemas/edoc-queue-job-group';
import IEdocQueueJobGroup from '../interfaces/edoc-queue-job-group.interface';

@Injectable()
export class EdocQueueJobGroupService {
  constructor(
    @InjectModel(EdocQueueJobGroup.name)
    private readonly edocQueueJobGroupModel: Model<EdocQueueJobGroup>,
  ) {}

  getNewEdocQueueJobGroupRecord(dto: IEdocQueueJobGroup) {
    return new this.edocQueueJobGroupModel(dto);
  }

  async increaseFinishedJobByOne(id: Types.ObjectId, isSuccess: boolean) {
    return this.edocQueueJobGroupModel.findByIdAndUpdate(
      id,
      { $inc: { finished: 1, succeeded: isSuccess ? 1 : 0 } },
      { new: true },
    );
  }

  async findByIdorThrow(id: string | Types.ObjectId) {
    const job = await this.edocQueueJobGroupModel.findById(id).exec();
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  isFinishedJob(jobRecord: MongoPlainJsObject<ExecFlowQueueJob>) {
    return jobRecord.finished === jobRecord.total;
  }
}
