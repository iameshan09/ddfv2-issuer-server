import { Prop, Schema } from '@nestjs/mongoose';
import Position from './position.schema';
import Dimensions from './dimensions.schema';

@Schema({ _id: false })
class DigitalWizardDocTemplatePageBasicComponent {
  @Prop({ required: true })
  component_id: string;

  @Prop({ required: true })
  flow_step_id: string;

  @Prop({ required: true })
  position: Position;

  @Prop({ required: true })
  dimensions: Dimensions;

  @Prop({ trim: true })
  label?: string;
}

export default DigitalWizardDocTemplatePageBasicComponent;
