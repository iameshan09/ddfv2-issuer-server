import { Transform } from 'class-transformer';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

class IdIncludedParamDto {
  @IsMongoId()
  @IsCustomString()
  id: string;
}

class DualIdsInParamDto extends IdIncludedParamDto {
  @IsMongoId()
  @IsCustomString()
  id2: string;
}

export { IdIncludedParamDto, DualIdsInParamDto };
