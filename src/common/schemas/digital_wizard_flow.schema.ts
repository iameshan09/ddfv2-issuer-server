import { Prop, Schema } from '@nestjs/mongoose';
import DigitalWizardFlowStep from './digital_wizard_flow_step.schema';
import DigitalWizardFlowFinalReviewer from './digital_wizard_flow_final_reviewer.schema';

@Schema({ _id: false })
class DigitalWizardFlow {
  @Prop({
    required: true,
  })
  force_sequence: boolean;

  @Prop({
    required: true,
  })
  steps: DigitalWizardFlowStep[];

  @Prop()
  final_reviewer?: DigitalWizardFlowFinalReviewer;
}

export default DigitalWizardFlow;
