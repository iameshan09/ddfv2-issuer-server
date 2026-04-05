import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayUnique,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { Permission, PermissionType } from '../generated/permissions.enum';
import filterPermissionType from '../utils/filter-permssion-type.util';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

class CreatePermissionGroupDto {
  @IsCustomString()
  name: string;

  @IsArray({ message: 'Permissions must be an array' })
  @ArrayMinSize(1, { message: 'At least one valid permission is required' })
  @ArrayUnique({ message: 'Duplicate permissions are not allowed' })
  @IsEnum(Permission, { each: true, message: 'Invalid permission value' })
  @Transform(filterPermissionType)
  permissions: PermissionType[];
}

export default CreatePermissionGroupDto;
