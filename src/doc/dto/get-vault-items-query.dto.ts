import { IsEnum, IsOptional } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import SortingMethod from 'src/common/enums/sorting-method.enum';

class GetVaultItemsQueryDto extends BasicPaginationDto {
  @IsEnum(SortingMethod)
  @IsCustomString()
  @IsOptional()
  sortMethod?: SortingMethod;

  @IsCustomString()
  @IsOptional()
  sortField?: string;
}

export default GetVaultItemsQueryDto;
