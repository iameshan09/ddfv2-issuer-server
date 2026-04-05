import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { transformToNumber } from 'src/utils/transformer.utils';

class PositionDto {
  @Min(0)
  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  x: number;

  @Min(0)
  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  y: number;
}

export default PositionDto;
