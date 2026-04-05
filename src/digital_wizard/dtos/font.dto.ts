import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import { transformToNumber } from 'src/utils/transformer.utils';

class Font {
  @IsCustomString()
  style: string;

  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  size: number;
}

export default Font;
