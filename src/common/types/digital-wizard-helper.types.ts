import { Types } from 'mongoose';
import { BaseUserReducedV2 } from '../interfaces/base-user-schema.interfaces';
import DigitalWizardFlowFinalReviewer from '../schemas/digital_wizard_flow_final_reviewer.schema';
import DigitalWizardFlowStep from '../schemas/digital_wizard_flow_step.schema';
import { DocFlowStep } from '../schemas/doc_flow_step.schema';
import DigitalWizardDocTemplatePageBasicComponent from '../schemas/digital_wizard_doc_template_page_basic_component.schema';
import MakeOptional from './make-optional-type';
import { DocFlowFinalReviewer } from '../schemas/doc-flow-final-reviewer.schema';
import UserSrc from '../enums/user_src.enum';

type ExpandedFlowStep = DigitalWizardFlowStep & DocFlowStep;

type ExpandedFinalReviewStep = DigitalWizardFlowFinalReviewer &
  DocFlowFinalReviewer & {
    step_id: string;
    step_name: string;
    path: UserSrc;
  };

type TCombinedFlowAndFinalReviewSteps = MakeOptional<
  ExpandedFlowStep,
  | 'id'
  | 'is_owner'
  | 'prerequisite_steps'
  | 'text_items'
  | 'type'
  | 'src'
  | 'sequence'
>;

type ExpandedFlowStepWithDocId = ExpandedFlowStep & {
  docId: Types.ObjectId;
};

export {
  ExpandedFlowStep,
  ExpandedFinalReviewStep,
  ExpandedFlowStepWithDocId,
  TCombinedFlowAndFinalReviewSteps,
};
