import { IsMongoId } from 'class-validator';
import IsCustomString from 'src/common/decorators/validators/is-custom-string';

export class UpdateFcmTokenDto {
  @IsMongoId()
  @IsCustomString()
  session: string;

  @IsCustomString()
  fcm: string;
}
