// dto/update-organization.dto.ts
import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { OrganizationType } from 'src/common/enums/organization-type.enum';
import { AddressDto } from 'src/common/dtos/address.dto';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class UpdateOrganizationDto {
  @MinLength(2)
  @MaxLength(100)
  @IsCustomString()
  @IsOptional()
  name?: string;

  @IsEnum(OrganizationType)
  @IsCustomString()
  @IsOptional()
  organizationType?: OrganizationType;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;
}
