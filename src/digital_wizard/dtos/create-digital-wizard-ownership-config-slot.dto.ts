import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty, IsBoolean, IsEnum } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import UserSrc from 'src/common/enums/user_src.enum';

export class OwnershipSlotDto {
  @IsCustomString()
  id: string;

  @IsCustomString()
  name: string;

  @IsBoolean()
  @IsNotEmpty()
  notifications_enabled: boolean;

  @IsBoolean()
  @IsNotEmpty()
  mails_enabled: boolean;

  @IsBoolean()
  @IsNotEmpty()
  is_required_kyc: boolean;

  @IsEnum(UserSrc)
  @IsCustomString()
  src: UserSrc;
}
