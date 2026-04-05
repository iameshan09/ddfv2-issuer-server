import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import { trimString } from 'src/utils/transformer.utils';

class EFIComponentSlot {
  @IsCustomString()
  component_id: string;
}

class EFISignComponentSlot extends EFIComponentSlot {}

class EFITextComponentSlot extends EFIComponentSlot {
  @IsCustomString()
  text: string;
}

class ExecuteFlowInstanceDto {
  @IsCustomString()
  stepId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EFISignComponentSlot)
  @IsUniqueWhenDefined('component_id')
  signs: EFISignComponentSlot[] = [];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EFITextComponentSlot)
  @IsUniqueWhenDefined('component_id')
  texts: EFITextComponentSlot[] = [];
}

export {
  ExecuteFlowInstanceDto,
  EFISignComponentSlot,
  EFITextComponentSlot,
  EFIComponentSlot,
};
