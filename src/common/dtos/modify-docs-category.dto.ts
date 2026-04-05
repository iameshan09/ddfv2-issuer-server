import { ArrayMinSize, ArrayUnique, IsArray, IsMongoId } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

class ModifyDocsCategoryDto {
  @IsMongoId()
  @IsCustomString()
  categoryId: string;

  @IsArray({ message: 'docs must be an array' })
  @ArrayMinSize(1, { message: 'At least one doc is required' })
  @ArrayUnique({ message: 'Duplicate docs are not allowed' })
  @IsMongoId({ each: true })
  docs: string[];
}

export default ModifyDocsCategoryDto;
