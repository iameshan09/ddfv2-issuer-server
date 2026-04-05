import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

export class DigitalWizardFlowStepInvalidPrerequisitesFoundException extends BadRequestException {
  constructor(
    message: string,
    type: string = DigitalWizardExceptionType.DIGITAL_WIZARD_FLOW_STEP_INVALID_PRE_REQUISITE,
  ) {
    super(message, type);
  }
}
