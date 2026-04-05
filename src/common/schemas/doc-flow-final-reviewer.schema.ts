import { Prop, Schema } from '@nestjs/mongoose';
import DocFlowStepStatus from '../enums/doc-flow-step-status.enum';
import { Types } from 'mongoose';
import { InternalUser } from './internal-user.schema';
import QueueStatus from '../enums/queue_status.enum';

@Schema({
  _id: false,
})
class DocFlowFinalReviewer {
  @Prop({ required: true, ref: InternalUser.name })
  user: Types.ObjectId;

  @Prop({ default: DocFlowStepStatus.PENDING })
  status: string;

  @Prop()
  completed_at?: Date;

  @Prop({
    enum: QueueStatus,
  })
  queue_status?: QueueStatus;
}

export { DocFlowFinalReviewer };
