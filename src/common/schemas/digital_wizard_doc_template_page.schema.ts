import { Prop, Schema } from '@nestjs/mongoose';
import Dimensions from './dimensions.schema';
import DigitalWizardDocTemplatePageBasicComponent from './digital_wizard_doc_template_page_basic_component.schema';
import DigitalWizardDocTemplatePageTextComponent from './digital_wizard_doc_template_page_text_component.schema';

@Schema({ _id: false })
export class DigitalWizardDocTemplatePage {
  @Prop({ required: true })
  no: number;

  @Prop({ required: true })
  src: string;

  @Prop({ required: true })
  dimensions: Dimensions;

  @Prop()
  image_components?: DigitalWizardDocTemplatePageBasicComponent[];

  @Prop()
  text_components?: DigitalWizardDocTemplatePageTextComponent[];

  @Prop()
  resized_dimensions?: Dimensions;
}
