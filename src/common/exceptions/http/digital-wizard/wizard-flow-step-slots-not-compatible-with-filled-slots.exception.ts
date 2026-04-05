import DigitalWizardExceptionType from 'src/common/enums/exceptions/wizard_exception_types.enum';
import { BadRequestException } from '@nestjs/common';

export class WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException extends BadRequestException {
  constructor(message: string) {
    super(
      message,
      DigitalWizardExceptionType.DIGITAL_WIZARD_FLOW_STEP_SLOTS_NOT_COMPATIBLE_WITH_FILLED_FLOW_SLOTS,
    );
  }
}
