import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '@nestjs/common';

export class WizardProvidedTemplateDataNotCompatibleWithFlowStepsException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_PROVIDED_TEMPLATE_DATA_NOT_COMPATIBLE_WITH_FLOW_STEPS,
    );
  }
}
