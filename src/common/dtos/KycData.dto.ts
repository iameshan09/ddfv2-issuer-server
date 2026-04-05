import { Transform } from 'class-transformer';
import {
    IsEnum,
    IsNotEmpty,
    IsString,
    Matches,
    MaxLength,
} from 'class-validator';
import { CommonRegexes } from '../enums/regexs.enum';
import { CustomAnalysisType } from '../enums/custom-kyc-types.enum';

export default class KYCDataRequest {
    @Transform(({ value }) => value.trim())
    @IsString()
    @IsNotEmpty()
    @MaxLength(90)
    name: string;

    @Transform(({ value }) => value.trim())
    @IsString()
    @IsNotEmpty()
    @Matches(CommonRegexes.NIC)
    no: string;

    @IsEnum(CustomAnalysisType)
    @IsNotEmpty()
    @Transform(({ value }) => value.trim())
    documentType: CustomAnalysisType;
}
