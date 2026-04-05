import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { ConflictException } from '../conflict.exception';

export class DigitalWizardNotInRequiredStageException extends ConflictException {
  constructor(
    message: string,
    type: string = DigitalWizardExceptionType.DIGITAL_WIZARD_NOT_IN_REQUIRED_STAGE,
  ) {
    super(message, type);
  }
}
