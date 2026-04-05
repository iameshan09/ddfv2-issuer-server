import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { NotFoundException } from '../not-found.exception';

export class DigitalWizardNotFoundException extends NotFoundException {
  constructor(
    message: string,
    type: string = DigitalWizardExceptionType.DIGITAL_WIZARD_NOT_FOUND,
  ) {
    super(message, type);
  }
}
