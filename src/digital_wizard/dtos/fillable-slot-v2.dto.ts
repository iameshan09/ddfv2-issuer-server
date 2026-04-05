import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import FillableSlotDto from './fillable-slot.dto';
import { OmitType } from '@nestjs/mapped-types';

class FillableSlotDtoV2 extends OmitType(FillableSlotDto, ['user'] as const) {
  @IsCustomString()
  user: string;
}

export default FillableSlotDtoV2;
