import {
  IsString,
  IsEnum,
  IsBoolean,
  IsArray,
  IsOptional,
  IsNotEmpty,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { DigitalWizardFlowStepType } from '../../common/enums/digital_wizard_flow_step_type.enum';
import UserSrc from 'src/common/enums/user_src.enum';
import FlowStepCommonOptionsDto from './flow-step-common-options';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class CreateDigitalWizardFlowStepDto extends FlowStepCommonOptionsDto {
  @IsCustomString()
  id: string;

  @IsCustomString()
  step_name: string;

  @IsEnum(DigitalWizardFlowStepType)
  @IsCustomString()
  type: DigitalWizardFlowStepType;

  @IsEnum(UserSrc)
  @IsCustomString()
  src: UserSrc;

  @IsBoolean()
  @IsOptional()
  is_owner: boolean = false;

  @IsArray()
  @IsCustomString({ each: true })
  @IsOptional()
  prerequisite_steps: string[] = [];
}
