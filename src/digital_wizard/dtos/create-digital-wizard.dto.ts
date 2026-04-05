import {
  IsEnum,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { DigitalWizardIssueMode } from '../../common/enums/digital_wizard_issue_mode.enum';
import { CreateDigitalWizardFlowDto } from './create-digital-wizard-flow.dto';
import { CreateDigitalWizardOwnershipConfigDto } from './create-digital-wizard-ownership-config.dto';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import { DigitalWizardTemplateDto } from './digital-wizard-template.dto';

export class CreateDigitalWizardDto {
  @IsCustomString()
  title: string;

  @IsEnum(DigitalWizardIssueMode)
  @IsCustomString()
  issue_mode: DigitalWizardIssueMode;

  @ValidateNested()
  @Type(() => CreateDigitalWizardFlowDto)
  @IsNotEmpty()
  flow: CreateDigitalWizardFlowDto;

  @ValidateNested()
  @Type(() => CreateDigitalWizardOwnershipConfigDto)
  @IsNotEmpty()
  ownership_configuration: CreateDigitalWizardOwnershipConfigDto;

  @ValidateNested()
  @Type(() => DigitalWizardTemplateDto)
  @IsOptional()
  template?: DigitalWizardTemplateDto;
}
