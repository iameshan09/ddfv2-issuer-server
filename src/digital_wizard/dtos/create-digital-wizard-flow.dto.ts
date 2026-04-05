import {
  IsBoolean,
  IsArray,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
  Validate,
  ValidatorConstraint,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateDigitalWizardFlowStepDto } from './create-digital-wizard-flow-step.dto';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import { CreateDigitalWizardFlowFinalReviewerDto } from './create-digital-wizard-flow-final-reviewer.dto';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';

export class CreateDigitalWizardFlowDto {
  @IsBoolean()
  force_sequence: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDigitalWizardFlowStepDto)
  @IsNotEmpty()
  @IsUniqueWhenDefined('id')
  steps: CreateDigitalWizardFlowStepDto[];

  @ValidateNested()
  @Type(() => CreateDigitalWizardFlowFinalReviewerDto)
  @IsNotEmpty()
  @IsOptional()
  final_reviewer?: CreateDigitalWizardFlowFinalReviewerDto;

  @ValidateIf((o) => !o.final_reviewer)
  @IsNotEmpty({
    message:
      'Steps must contain at least one item if final_reviewer is not provided.',
  })
  get stepsRequiredIfNoFinalReviewer(): any {
    return this.steps?.length ? true : undefined;
  }

  @ValidateIf((o) => !o.final_reviewer)
  @IsNotEmpty({
    message: 'Final reviewer is required if all steps are dummy signers.',
  })
  get finalReviewerRequiredIfNoDummySigners(): any {
    return !this.steps?.every(
      (s) => s.type === DigitalWizardFlowStepType.DUMMY_SIGNER,
    )
      ? true
      : undefined;
  }
}
