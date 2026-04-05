import { Prop, Schema } from '@nestjs/mongoose';
import { DocFlowStep } from './doc_flow_step.schema';
import { Types } from 'mongoose';
import { InternalUser } from './internal-user.schema';
import { DocFlowFinalReviewer } from './doc-flow-final-reviewer.schema';

@Schema({ _id: false })
class DocFlow {
  @Prop({ required: true, type: [DocFlowStep] })
  steps: DocFlowStep[];

  @Prop({ type: DocFlowFinalReviewer })
  final_reviewer?: DocFlowFinalReviewer;
}

export default DocFlow;
