import { Types } from 'mongoose';
import DigitalWizardDocTemplatePageBasicComponent from '../schemas/digital_wizard_doc_template_page_basic_component.schema';
import DigitalWizardDocTemplatePageTextComponent from '../schemas/digital_wizard_doc_template_page_text_component.schema';
import { DocFlowStep } from '../schemas/doc_flow_step.schema';
import { DocOwner } from '../schemas/doc-owner.schema';
import OwnershipSlot from '../schemas/digital_wizard_ownership_slot.schema';

type ExpandedTextComponent = DigitalWizardDocTemplatePageTextComponent & {
  user: Types.ObjectId;
};

type ExpandedSignComponent = DigitalWizardDocTemplatePageBasicComponent & {
  user: Types.ObjectId;
};

type ExpandedOwner = DocOwner & OwnershipSlot;

export { ExpandedTextComponent, ExpandedSignComponent, ExpandedOwner };
