import {
  IsString,
  IsNotEmpty,
  MaxLength,
  MinLength,
  IsEnum,
  IsOptional,
  IsEmail,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { OrganizationType } from 'src/common/enums/organization-type.enum';
import { AddressDto } from 'src/common/dtos/address.dto';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class CreateOrganizationDto {
  @MinLength(2)
  @MaxLength(100)
  @IsCustomString()
  name: string;

  @IsEnum(OrganizationType)
  @IsCustomString()
  organizationType: OrganizationType;

  @IsEmail()
  @IsCustomString({ lowercase: true })
  @IsOptional()
  email?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;
}
