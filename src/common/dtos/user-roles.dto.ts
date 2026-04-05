import { ArrayMinSize, ArrayUnique, IsArray, IsMongoId } from 'class-validator';

class UserRolesDto {
  @IsArray({ message: 'Roles must be an array' })
  @ArrayMinSize(1, { message: 'At least one role is required' })
  @ArrayUnique({ message: 'Duplicate roles are not allowed' })
  @IsMongoId({ each: true })
  roles: string[];
}

export default UserRolesDto;
