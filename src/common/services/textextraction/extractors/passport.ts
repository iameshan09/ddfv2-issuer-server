import { ConfigService } from "@nestjs/config";
import DocumentExtractor from "../extractor";
import { AnalyzeIDCommand, AnalyzeIDCommandInput, AnalyzeIDCommandOutput, FeatureType, IdentityDocumentField } from "@aws-sdk/client-textract";
import { S3Bucket } from "src/common/enums/s3_bucket.enum";
import { BadRequestException } from "@nestjs/common";

export default class PassportAnalysisExtractor extends DocumentExtractor {
    constructor(config: ConfigService) {
        super(config)
    }

    async analyse(bucket: S3Bucket, key: string, features?: FeatureType[]): Promise<AnalyzeIDCommandOutput> {
        const params: AnalyzeIDCommandInput = {
            DocumentPages: [
                {
                    S3Object: {
                        Bucket: bucket,
                        Name: key,
                    },
                },
            ],
        };
        try {
            const cmd = new AnalyzeIDCommand(params);
            return await this.getClient().send(cmd);
        } catch (error) {
            throw new Error(`Textract analysis failed: ${error.message}`);
        }
    }

    extractPersonalNumberFromMRZ(data: IdentityDocumentField): string {
        // const mrz = data.ValueDetection?.Text?.replace(/\n/g, '').trim();
        const mrzSecondLine = data.ValueDetection?.Text?.trim().split('\n')[1];
        // Position is Personal Number of MRZ code is second line 29-42 it is standard
        // refere this : https://www.icao.int/publications/pages/publication.aspx?docnum=9303
        let personalNumber = mrzSecondLine?.slice(28, 42);
        personalNumber = personalNumber?.replace(/<.*$/, '');
        if (!personalNumber) {
            throw new BadRequestException('Invalid MRZ Code');
        }
        return personalNumber;
    }

    extractFullNameFromPassportData(data: IdentityDocumentField[]): string {
        // Create a map for storing name parts
        const nameParts: Record<string, string> = {
            FIRST_NAME: '',
            MIDDLE_NAME: '',
            LAST_NAME: '',
        };

        // Populate the name parts map
        data.forEach((element) => {
            const type = element.Type?.Text;
            if (type && nameParts.hasOwnProperty(type)) {
                nameParts[type] = element.ValueDetection?.Text?.trim() ?? '';
            }
        });

        // Destructure the values from the map for clarity
        const {
            FIRST_NAME: firstName,
            MIDDLE_NAME: middleName,
            LAST_NAME: lastName,
        } = nameParts;

        // Remove first name from middle name and last name if it appears
        let cleanedFirstName = firstName;
        let cleanedMiddleName = middleName;
        let cleanedLastName = lastName;

        if (firstName) {
            if (cleanedMiddleName.includes(firstName)) {
                cleanedMiddleName = cleanedMiddleName.replace(firstName, '').trim();
            }
            if (cleanedLastName.includes(firstName)) {
                cleanedLastName = cleanedLastName.replace(firstName, '').trim();
            }
        }

        if (middleName) {
            if (cleanedFirstName.includes(middleName)) {
                cleanedFirstName = cleanedFirstName.replace(middleName, '').trim();
            }
            if (cleanedLastName.includes(middleName)) {
                cleanedLastName = cleanedLastName.replace(middleName, '').trim();
            }
        }

        if (lastName) {
            if (cleanedFirstName.includes(lastName)) {
                cleanedFirstName = cleanedFirstName.replace(lastName, '').trim();
            }
            if (cleanedMiddleName.includes(lastName)) {
                cleanedMiddleName = cleanedMiddleName.replace(lastName, '').trim();
            }
        }

        // Build the full name dynamically
        const fullNameParts: string[] = [
            firstName,
            cleanedMiddleName,
            cleanedLastName,
        ].filter(Boolean);

        // Return the full name as a single string, joining parts with a space
        return fullNameParts.join(' ').trim();
    }
}