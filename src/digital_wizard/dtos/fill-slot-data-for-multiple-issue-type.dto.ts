import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import FillableSlotDto from './fillable-slot.dto';
import AreAllArraysSameLength from 'src/common/decorators/validators/are-all-arrays-same-length';
import FillSlotDataFlowV2Dto from './fill-slot-data-flow-v2.dto';

export class FilledOwnershipGroup {
  @ValidateNested({ each: true })
  @IsUniqueWhenDefined('value')
  @IsUniqueWhenDefined('id')
  @Type(() => FillableSlotDto)
  @ArrayMinSize(1)
  @IsArray()
  @IsNotEmpty()
  slots: FillableSlotDto[] = [];
}

class FillSlotDataForMultipleIssueTypeDto {
  @ValidateNested({ each: true })
  @Type(() => FilledOwnershipGroup)
  @AreAllArraysSameLength('slots', {
    message: 'All slots arrays must have the same length.',
  })
  @ArrayMinSize(2)
  @IsArray()
  @IsNotEmpty()
  ownership_groups: FilledOwnershipGroup[] = [];

  @ValidateNested()
  @Type(() => FillSlotDataFlowV2Dto)
  @IsNotEmpty()
  flow: FillSlotDataFlowV2Dto;
}

export default FillSlotDataForMultipleIssueTypeDto;
