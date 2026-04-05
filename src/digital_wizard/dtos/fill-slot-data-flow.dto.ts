import {
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import FillableSlotDto from './fillable-slot.dto';

class FillSlotDataFlowDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FillableSlotDto)
  @IsNotEmpty()
  @IsUniqueWhenDefined('value')
  @IsUniqueWhenDefined('id')
  steps: FillableSlotDto[] = [];

  @IsNotEmpty()
  @IsMongoId()
  @Transform(({ value }) => value?.trim())
  @IsString()
  @IsOptional()
  final_reviewer?: string;
}

export default FillSlotDataFlowDto;
