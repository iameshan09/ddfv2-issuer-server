import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { UnauthorizedException } from '../unauthorized.exception';

class WizardUserNotInStepsOrFinalReviewerException extends UnauthorizedException {
  constructor(
    message: string,
    type = DigitalWizardExceptionType.DIGITAL_WIZARD_USER_NOT_IN_STEPS_OR_FINAL_REVIEWER,
  ) {
    super(message, type);
  }
}

export default WizardUserNotInStepsOrFinalReviewerException;
