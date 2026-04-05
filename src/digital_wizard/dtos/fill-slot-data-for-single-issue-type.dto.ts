import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import FillableSlotDto from './fillable-slot.dto';
import FillSlotDataFlowDto from './fill-slot-data-flow.dto';

class FillSlotDataForSingleIssueTypeDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FillableSlotDto)
  @IsNotEmpty()
  @IsUniqueWhenDefined('value')
  @IsUniqueWhenDefined('id')
  filled_ownership_slots: FillableSlotDto[] = [];

  @ValidateNested()
  @Type(() => FillSlotDataFlowDto)
  @IsNotEmpty()
  flow: FillSlotDataFlowDto;
}

export { FillSlotDataForSingleIssueTypeDto };
