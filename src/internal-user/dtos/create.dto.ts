import { ArrayMinSize, IsArray, IsMongoId } from 'class-validator';
import BaseUserDto from '../../common/dtos/base-user.dto';

class CreateInternalUserDto extends BaseUserDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one permission group is required.' })
  @IsMongoId({ each: true })
  permissionGroups: string[];
}

export default CreateInternalUserDto;
