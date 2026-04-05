import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class DigitalWizardTemplate {
  @Prop()
  name: string;
}

export default DigitalWizardTemplate;
