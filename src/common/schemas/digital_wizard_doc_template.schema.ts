import { Prop, Schema } from '@nestjs/mongoose';
import { DigitalWizardDocTemplatePage } from './digital_wizard_doc_template_page.schema';

@Schema({ _id: false })
class DigitalWizardDocTemplate {
  @Prop({ required: true })
  src: string;

  @Prop({ required: true })
  pages: DigitalWizardDocTemplatePage[];
}

export default DigitalWizardDocTemplate;
