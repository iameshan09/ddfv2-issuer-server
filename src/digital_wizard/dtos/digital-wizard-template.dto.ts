import { IsString } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class DigitalWizardTemplateDto {
  @IsCustomString()
  name: string;
}
