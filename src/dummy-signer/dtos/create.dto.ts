import { IsEmail } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class CreateDummySignerDto {
  @IsCustomString()
  name: string;

  @IsEmail()
  @IsCustomString({ lowercase: true })
  email: string;
}
