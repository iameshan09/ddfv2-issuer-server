import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { transformToNumber, trimString } from 'src/utils/transformer.utils';
import IsCustomString from '../decorators/validators/is-custom-string';
import SortingMethod from '../enums/sorting-method.enum';

class BasicSortDto {
  @IsEnum(SortingMethod)
  @IsCustomString()
  @IsOptional()
  sortMethod?: SortingMethod;

  @IsCustomString()
  @IsOptional()
  sortField?: string;
}

export default BasicSortDto;
