import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import OverviewDataType from '../enums/overview-data-type.enum';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import { IsEnum } from 'class-validator';

class GetOverviewDataParamsDto extends IdIncludedParamDto {
  @IsEnum(OverviewDataType)
  @IsCustomString()
  type: OverviewDataType;
}

export default GetOverviewDataParamsDto;
