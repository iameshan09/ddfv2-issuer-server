import { Prop, Schema } from '@nestjs/mongoose';
import { REFERENCE_PATH_DIGITAL_DOCUMENT_FLOW_STEP_ID } from '../constants/reference_paths.constants';
import { Types } from 'mongoose';
import { ExternalUser } from './external-user.schema';
import { InternalUser } from './internal-user.schema';
import { DummySigner } from './dummy_signer.schema';
import DocFlowStepStatus from '../enums/doc-flow-step-status.enum';
import DocFlowStepTextItem from './doc_flow_step_text_item.schema';
import QueueStatus from '../enums/queue_status.enum';

@Schema({
  _id: false,
})
class DocFlowStep {
  @Prop({ required: true })
  step_id: string;

  @Prop({
    required: true,
    refPath: REFERENCE_PATH_DIGITAL_DOCUMENT_FLOW_STEP_ID,
  })
  user: Types.ObjectId;

  @Prop({
    required: true,
    enum: [InternalUser.name, ExternalUser.name, DummySigner.name],
  })
  path: string;

  @Prop({
    required: true,
    enum: DocFlowStepStatus,
  })
  status: string;

  @Prop({ required: true, type: [DocFlowStepTextItem] })
  text_items?: DocFlowStepTextItem[];

  @Prop()
  completed_at?: Date;

  @Prop({
    enum: QueueStatus,
  })
  queue_status?: QueueStatus;
}

export { DocFlowStep };
