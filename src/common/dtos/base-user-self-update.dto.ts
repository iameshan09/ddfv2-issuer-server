import IsCustomString from '../decorators/validators/is-custom-string';

class BaseUserSelfUpdateDto {
  @IsCustomString()
  firstName: string;

  @IsCustomString()
  lastName: string;
}

export default BaseUserSelfUpdateDto;
