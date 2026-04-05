import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class DocFlowStepTextItem {
  @Prop({ required: true })
  component_id: string;

  @Prop({ required: true })
  text: string;
}

export default DocFlowStepTextItem;
