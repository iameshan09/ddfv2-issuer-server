import { IsEnum, IsOptional } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import NavEnum from 'src/common/enums/nav.enum';

class QueryGetNonFinalizedDocPreview {
  @IsEnum(NavEnum)
  @IsCustomString()
  @IsOptional()
  nav?: NavEnum;
}

export default QueryGetNonFinalizedDocPreview;
