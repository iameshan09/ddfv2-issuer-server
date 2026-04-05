// common/address.dto.ts
import { IsOptional, IsString, MaxLength } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

export class AddressDto {
  @MaxLength(100)
  @IsCustomString()
  @IsOptional()
  street?: string;

  @MaxLength(50)
  @IsCustomString()
  @IsOptional()
  city?: string;

  @MaxLength(50)
  @IsCustomString()
  @IsOptional()
  state?: string;

  @MaxLength(20)
  @IsCustomString()
  @IsOptional()
  postalCode?: string;

  @MaxLength(50)
  @IsCustomString()
  @IsOptional()
  country?: string;
}
