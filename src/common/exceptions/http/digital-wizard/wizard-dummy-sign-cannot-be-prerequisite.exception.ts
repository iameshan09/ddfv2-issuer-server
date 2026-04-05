import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

class WizardDummySignCannotBePrerequisiteException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_DUMMY_SIGN_CANNOT_BE_PRE_REQUISITE,
    );
  }
}

export default WizardDummySignCannotBePrerequisiteException;
