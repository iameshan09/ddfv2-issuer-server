import {
  ArrayMinSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  ValidateIf,
} from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

class MultipleJobDto {
  @IsBoolean()
  @IsNotEmpty()
  intendedToSelectAll: boolean;

  @IsMongoId()
  @IsCustomString()
  wizardId: string;

  @ValidateIf((o) => !o.intendedToSelectAll)
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsMongoId({ each: true })
  @IsCustomString({ each: true })
  docs: string[] = [];
}

export default MultipleJobDto;
