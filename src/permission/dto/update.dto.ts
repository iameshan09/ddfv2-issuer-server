import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayUnique,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { Permission, PermissionType } from '../generated/permissions.enum';
import filterPermissionType from '../utils/filter-permssion-type.util';
import { trimString } from 'src/utils/transformer.utils';
import { AtLeastOneField } from 'src/common/decorators/validators/at-least-one-field.constraint';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

class UpdatePermissionGroupDto {
  @IsCustomString()
  @IsOptional()
  name?: string;

  @IsArray({ message: 'Permissions must be an array' })
  @ArrayMinSize(1, { message: 'At least one valid permission is required' })
  @ArrayUnique({ message: 'Duplicate permissions are not allowed' })
  @IsEnum(Permission, { each: true, message: 'Invalid permission value' })
  @Transform(filterPermissionType)
  @IsOptional()
  permissions?: PermissionType[];

  @AtLeastOneField(['name', 'permissions'], {
    message: 'At least one of name or permissions must be provided',
  })
  _atLeastOneFieldCheck: any;
}

export default UpdatePermissionGroupDto;
