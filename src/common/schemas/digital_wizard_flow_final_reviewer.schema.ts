import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class DigitalWizardFlowFinalReviewer {
  @Prop({
    default: false,
  })
  is_required_kyc: boolean;

  @Prop({
    default: false,
  })
  notifications_enabled: boolean;

  @Prop({
    default: false,
  })
  mails_enabled: boolean;
}

export default DigitalWizardFlowFinalReviewer;
