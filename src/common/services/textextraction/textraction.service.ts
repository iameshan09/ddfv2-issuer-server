import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { DocumentTextractionFactoryService } from "./factory.service";
import { CustomAnalysisType } from "src/common/enums/custom-kyc-types.enum";
import { AnalyzedDocResult, TextractionKeyValueOutput } from "src/common/types/textextraction.types";
import PassportAnalysisExtractor from "./extractors/passport";
import { AnalyzeIDCommandOutput } from "@aws-sdk/client-textract";
import { S3Bucket } from "src/common/enums/s3_bucket.enum";
import LicenceAnalysisExtractor from "./extractors/licence";
import DocumentAnalysisExtractor from "./extractors/document";
import { CommonRegexes } from "src/common/enums/regexs.enum";

@Injectable()
export default class TextractionService {
    private DEFAULT_CONFIDENCE_LEVEL = 40;

    constructor(private extractionFactory: DocumentTextractionFactoryService) { }

    async check(type: CustomAnalysisType, path: string, bucket: S3Bucket) {
        switch (type) {
            case CustomAnalysisType.PASSPORT:
                return this.analysePassport(type, path, bucket);
            case CustomAnalysisType.DRIVING_LICENSE:
                return this.analyseLicence(type, path, bucket);
            default:
                throw new Error('Unsupported analysis type');
        }
    }

    private async analysePassport(
        type: CustomAnalysisType,
        path: string,
        bucket: S3Bucket,
    ): Promise<AnalyzedDocResult> {
        // let extractor;
        // Extract data from Passport Extractor
        const extractor = this.extractionFactory.createExtractor(type);
        if (extractor instanceof PassportAnalysisExtractor) {
            const data: AnalyzeIDCommandOutput = await extractor.analyse(
                bucket,
                path,
            );
            let fullname: string = '';
            let nic: string = '';
            if (data.IdentityDocuments) {
                for (const fields of data.IdentityDocuments) {
                    if (fields.IdentityDocumentFields) {
                        for (const field of fields.IdentityDocumentFields) {
                            if (field.Type?.Text === 'ID_TYPE') {
                                if (
                                    field.ValueDetection?.Text !== 'PASSPORT' ||
                                    !field.ValueDetection?.Confidence ||
                                    field.ValueDetection?.Confidence < this.DEFAULT_CONFIDENCE_LEVEL
                                ) {
                                    throw new BadRequestException(
                                        'Invalid or unclear document attached, Please try again with new Image',
                                    );
                                }
                            }
                            if (field.Type?.Text === 'MRZ_CODE') {
                                // Proceess and set nic
                                nic = extractor.extractPersonalNumberFromMRZ(field);
                            }
                        }
                        //   Process Extraction
                        //   Access Name Related Texture
                        fullname = extractor.extractFullNameFromPassportData(
                            fields.IdentityDocumentFields,
                        );
                    }
                }
            }
            return { fullname, nic };
        } else {
            throw new InternalServerErrorException('Service not available');
        }
    }

    private async analyseLicence(
        type: CustomAnalysisType,
        path: string,
        bucket: S3Bucket,
    ): Promise<AnalyzedDocResult> {
        let extractor = this.extractionFactory.createExtractor(type);
        if (extractor instanceof LicenceAnalysisExtractor) {
            const data: AnalyzeIDCommandOutput = await extractor.analyse(
                bucket,
                path,
            );
            let fullname: string = '';
            let nic: string;
            if (data.IdentityDocuments) {
                for (const fields of data.IdentityDocuments) {
                    if (fields.IdentityDocumentFields) {
                        for (const field of fields.IdentityDocumentFields) {
                            console.log(field);
                            if (field.Type?.Text === 'ID_TYPE') {
                                if (
                                    field.ValueDetection?.Text !== 'DRIVER LICENSE FRONT' ||
                                    !field.ValueDetection?.Confidence ||
                                    field.ValueDetection?.Confidence < this.DEFAULT_CONFIDENCE_LEVEL
                                ) {
                                    throw new BadRequestException(
                                        'Invalid or unclear document attached, Please try again with new Image',
                                    );
                                }
                            }
                        }
                        //   Process Extraction
                        //   Access Name Related Texture
                        fullname = extractor.extractFullNameFromLicenceData(
                            fields.IdentityDocumentFields,
                        );
                    }
                }
            }
            //   Extract nic from Sri Lanka Driving Licence
            extractor = this.extractionFactory.createExtractor(
                CustomAnalysisType.DEFAULT
            );
            if (extractor instanceof DocumentAnalysisExtractor) {
                const extractionResponse = await extractor.analyse(bucket, path, [
                    'FORMS',
                    'LAYOUT',
                ]);
                const values = extractor.requestKeyValuePair(extractionResponse);
                // 4d.  or 4c. is identiity key of Sri Lankan Driving Licence
                const extractNic: TextractionKeyValueOutput | undefined = values.find(
                    (v) => v.key === '4d.' || v.key === '4c.' || v.key === '4c',
                );

                if (!extractNic) {
                    // Extract from data
                    const response = extractor.requestInternalFilter(extractionResponse);
                    if (!response) {
                        throw new BadRequestException(
                            'Invalid or unclear document attached, Please try again with new Image',
                        );
                    }
                    if (response.length === 9) {
                        nic = `${response}V`;
                    } else {
                        nic = response;
                    }
                } else {
                    if (extractNic.value.length === 9) {
                        nic = `${extractNic.value}V`;
                    } else {
                        nic = extractNic.value;
                    }
                }
                // Validate NIC
                if (!CommonRegexes.NIC.test(nic)) {
                    throw new BadRequestException(
                        'Invalid or unclear document attached, Please try again with new Image',
                    );
                }
            } else {
                throw new InternalServerErrorException('Service not available');
            }
            return { fullname, nic };
        } else {
            throw new InternalServerErrorException('Service not available');
        }
    }
}