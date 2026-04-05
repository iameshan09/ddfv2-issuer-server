import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { CUSTOM_COLLECTION_NAME_EXEC_FLOW_QUEUE_JOB } from '../constants/custom_collection_names.constants';
import { HydratedDocument, Types } from 'mongoose';
import QueueJobGrop from './common/classes/queue-job-group.class';

export type EdocQueueJobGroupDocument = HydratedDocument<EdocQueueJobGroup>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_EXEC_FLOW_QUEUE_JOB,
})
export class EdocQueueJobGroup extends QueueJobGrop {
  @Prop({ required: true })
  wizardId: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export const EdocQueueJobGroupSchema =
  SchemaFactory.createForClass(EdocQueueJobGroup);
