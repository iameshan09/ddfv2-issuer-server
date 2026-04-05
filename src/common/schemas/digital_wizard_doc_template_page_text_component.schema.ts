import { Prop, Schema } from '@nestjs/mongoose';
import Position from './position.schema';
import Dimensions from './dimensions.schema';
import Font from './font.schema';
import DigitalWizardDocTemplatePageBasicComponent from './digital_wizard_doc_template_page_basic_component.schema';

@Schema({ _id: false })
class DigitalWizardDocTemplatePageTextComponent extends DigitalWizardDocTemplatePageBasicComponent {
  @Prop({ required: true })
  font: Font;
}

export default DigitalWizardDocTemplatePageTextComponent;
