import { Transform } from 'class-transformer';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

class FillableSlotDto {
  @IsCustomString()
  id: string;

  @IsMongoId()
  @IsCustomString()
  user: string;
}

export default FillableSlotDto;
