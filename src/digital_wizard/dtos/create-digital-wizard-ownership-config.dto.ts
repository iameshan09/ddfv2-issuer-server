import { Expose, Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import { OwnershipSlotDto } from './create-digital-wizard-ownership-config-slot.dto';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';
import { DigitalWizardOwnershipConfigMode } from 'src/common/enums/dignital_wizard_ownership_config_mode.enum';

export class CreateDigitalWizardOwnershipConfigDto {
  @Expose()
  @Transform(
    ({ value, obj }) => {
      const slots = obj?.slots;
      let v: DigitalWizardOwnershipConfigMode =
        DigitalWizardOwnershipConfigMode.SINGLE;
      if (Array.isArray(slots) && slots?.length > 1) {
        v = DigitalWizardOwnershipConfigMode.BULK;
      }
      return v;
    },
    { toClassOnly: true },
  )
  mode: DigitalWizardOwnershipConfigMode;

  @ValidateNested({ each: true })
  @Type(() => OwnershipSlotDto)
  @IsUniqueWhenDefined('id')
  @ArrayMinSize(1)
  @IsArray()
  @IsNotEmpty()
  slots: OwnershipSlotDto[];
}
