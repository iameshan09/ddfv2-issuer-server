import { IsEnum } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';

class CreateDigitalWizardFromTemplateDto {
  @IsCustomString()
  title: string;

  @IsEnum(DigitalWizardIssueMode)
  @IsCustomString()
  issue_mode: DigitalWizardIssueMode;
}

export default CreateDigitalWizardFromTemplateDto;
