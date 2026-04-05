import { Prop, Schema } from '@nestjs/mongoose';
import { DigitalWizardFlowStepType } from '../enums/digital_wizard_flow_step_type.enum';
import UserSrc from '../enums/user_src.enum';

@Schema({ _id: false })
class DigitalWizardFlowStep {
  @Prop({
    required: true,
    trim: true,
  })
  id: string;

  @Prop({
    required: true,
    trim: true,
  })
  step_name: string;

  @Prop({
    required: true,
    enum: DigitalWizardFlowStepType,
  })
  type: string;

  @Prop({
    required: true,
    enum: UserSrc,
  })
  src: string;

  @Prop({
    default: false,
  })
  is_required_kyc: boolean;

  @Prop({
    default: false,
  })
  is_owner: boolean;

  @Prop({
    type: [String],
    default: [],
  })
  prerequisite_steps: string[];

  @Prop({
    default: false,
  })
  notifications_enabled: boolean;

  @Prop({
    default: false,
  })
  mails_enabled: boolean;

  @Prop({
    required: true,
  })
  sequence: number;
}

export default DigitalWizardFlowStep;
