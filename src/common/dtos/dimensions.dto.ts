import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';
import { transformToNumber } from 'src/utils/transformer.utils';

class DimensionsDto {
  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  width: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  height: number;
}

export default DimensionsDto;
