import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

class DigitalWizardIssueModeMismatchException extends BadRequestException {
  constructor(
    message: string,
    type = DigitalWizardExceptionType.DIGITAL_WIZARD_ISSUE_MODE_MISMATCH,
  ) {
    super(message, type);
  }
}

export default DigitalWizardIssueModeMismatchException;
