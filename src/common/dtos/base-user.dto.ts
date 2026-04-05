import { IsEmail } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

class BaseUserDto {
  @IsCustomString()
  firstName: string;

  @IsCustomString()
  lastName: string;

  @IsEmail()
  @IsCustomString({ lowercase: true })
  email: string;

  // @IsArray()
  // @ArrayMinSize(1, { message: 'At least one permission group is required.' })
  // @IsMongoId({ each: true })
  // permissionGroups: string[];
}

export default BaseUserDto;
