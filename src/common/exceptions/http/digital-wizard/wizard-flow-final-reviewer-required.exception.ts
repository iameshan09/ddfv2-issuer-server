import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

class WizardFlowFinalReviewerRequiredException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_FLOW_FINAL_REVIEWER_REQUIRED,
    );
  }
}

export default WizardFlowFinalReviewerRequiredException;
