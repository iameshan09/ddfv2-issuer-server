import { CreateDigitalWizardFlowStepDto } from 'src/digital_wizard/dtos/create-digital-wizard-flow-step.dto';

interface CreateDigitalWizardFlowStepWithOptionalSequence
  extends CreateDigitalWizardFlowStepDto {
  sequence?: number;
}

export default CreateDigitalWizardFlowStepWithOptionalSequence;
