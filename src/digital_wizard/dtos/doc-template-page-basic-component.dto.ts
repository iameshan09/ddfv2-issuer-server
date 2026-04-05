import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import DimensionsDto from 'src/common/dtos/dimensions.dto';
import PositionDto from 'src/common/dtos/position.dto';
import { trimString } from 'src/utils/transformer.utils';

class DocTemplatePageBasicComponent {
  @IsCustomString()
  component_id: string;

  @IsCustomString()
  flow_step_id: string;

  @ValidateNested()
  @Type(() => PositionDto)
  @IsNotEmpty()
  position: PositionDto;

  @ValidateNested()
  @Type(() => DimensionsDto)
  @IsNotEmpty()
  dimensions: DimensionsDto;

  @IsString()
  @IsOptional()
  label?: string;
}

export default DocTemplatePageBasicComponent;
