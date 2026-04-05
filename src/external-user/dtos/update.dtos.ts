import { IsMongoId } from "class-validator";
import IsCustomString from "src/common/decorators/validators/is-custom-string";

export class UpdateExternalUserSignatureEventDto {
    @IsCustomString()
    url: string;

    @IsMongoId()
    @IsCustomString()
    externalUserId: string;
}