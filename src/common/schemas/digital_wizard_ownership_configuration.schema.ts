import { Prop, Schema } from '@nestjs/mongoose';
import OwnershipSlot from './digital_wizard_ownership_slot.schema';
import { DigitalWizardOwnershipConfigMode } from '../enums/dignital_wizard_ownership_config_mode.enum';

@Schema({ _id: false })
class OwnershipConfiguration {
  @Prop({
    required: true,
    enum: DigitalWizardOwnershipConfigMode,
  })
  mode: string;

  @Prop({
    required: true,
  })
  slots: OwnershipSlot[];
}

export default OwnershipConfiguration;
