import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '../bad-request.exception';

class WizardOwnershipSlotsNotCompatibleWithFilledOwnSlotsException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_OWNERSHIP_SLOTS_NOT_COMPATIBLE_WITH_FILLED_OWN_SLOTS,
    );
  }
}

export default WizardOwnershipSlotsNotCompatibleWithFilledOwnSlotsException;
