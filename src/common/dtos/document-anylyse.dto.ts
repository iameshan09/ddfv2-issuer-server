import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { CustomAnalysisType } from '../enums/custom-kyc-types.enum';

export default class CommonDocumentAnalyseDto {
    @IsNotEmpty()
    @IsEnum(CustomAnalysisType)
    @IsString()
    documentType: CustomAnalysisType;
}
