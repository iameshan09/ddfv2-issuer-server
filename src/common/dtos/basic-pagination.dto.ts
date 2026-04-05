import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { transformToNumber, trimString } from 'src/utils/transformer.utils';
import IsCustomString from '../decorators/validators/is-custom-string';

class BasicPaginationDto {
  @IsNumber()
  @Transform(transformToNumber)
  @IsOptional()
  skip?: number;

  @IsNumber()
  @Transform(transformToNumber)
  @IsOptional()
  limit?: number;

  @IsString()
  @IsOptional()
  search?: string;
}

export default BasicPaginationDto;
