import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '@nestjs/common';

export class WizardOwnershipSlotsNotCompatibleWithFlowStepsException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_OWNERSHIP_SLOTS_NOT_COMPATIBLE_WITH_FLOW_STEPS,
    );
  }
}
