import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { CUSTOM_COLLECTION_NAME_EXEC_FLOW_QUEUE_JOB } from '../constants/custom_collection_names.constants';
import { HydratedDocument, Types } from 'mongoose';
import QueueJobGrop from './common/classes/queue-job-group.class';

export type ExecFlowQueueJobDocument = HydratedDocument<ExecFlowQueueJob>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_EXEC_FLOW_QUEUE_JOB,
})
export class ExecFlowQueueJob extends QueueJobGrop {
  @Prop({ required: true })
  stepId: string;

  @Prop({ required: true })
  wizardId: Types.ObjectId;

  @Prop({ default: 0 })
  succeeded_endorsements: number;

  @Prop({ default: 0 })
  finished_endorsements: number;

  createdAt: Date;
  updatedAt: Date;
}

export const ExecFlowQueueJobSchema =
  SchemaFactory.createForClass(ExecFlowQueueJob);
