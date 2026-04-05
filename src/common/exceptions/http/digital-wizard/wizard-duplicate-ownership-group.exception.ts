import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

class WizardDuplicateOwnershipGroupException extends BadRequestException {
  constructor(
    message: string,
    type = DigitalWizardExceptionType.DIGITAL_WIZARD_DUPLICATE_OWNERSHIP_GROUP,
  ) {
    super(message, type);
  }
}

export default WizardDuplicateOwnershipGroupException;
