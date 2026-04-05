import { IsArray, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import FillableSlotDtoV2 from './fillable-slot-v2.dto';
import { OmitType } from '@nestjs/mapped-types';
import FillSlotDataFlowDto from './fill-slot-data-flow.dto';

class FillSlotDataFlowV2Dto extends OmitType(FillSlotDataFlowDto, [
  'steps',
] as const) {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FillableSlotDtoV2)
  @IsUniqueWhenDefined('user')
  @IsUniqueWhenDefined('id')
  @IsNotEmpty()
  steps: FillableSlotDtoV2[] = [];
}

export default FillSlotDataFlowV2Dto;
