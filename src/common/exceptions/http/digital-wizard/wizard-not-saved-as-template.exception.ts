import { BadRequestException } from '@nestjs/common';
import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';

class WizardNotSavedAsTemplateException extends BadRequestException {
  constructor(
    message: string,
    type: DigitalWizardExceptionType = DigitalWizardExceptionType.DIGITAL_WIZARD_NOT_SAVED_AS_TEMPLATE,
  ) {
    super(message, type);
  }
}

export default WizardNotSavedAsTemplateException;
