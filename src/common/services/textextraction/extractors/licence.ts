import { ConfigService } from "@nestjs/config";
import DocumentExtractor from "../extractor";
import { FeatureType, AnalyzeDocumentCommandOutput, AnalyzeIDCommandOutput, AnalyzeIDCommandInput, AnalyzeIDCommand, IdentityDocumentField } from "@aws-sdk/client-textract";
import { S3Bucket } from "src/common/enums/s3_bucket.enum";

export default class LicenceAnalysisExtractor extends DocumentExtractor {
    constructor(config: ConfigService) {
        super(config)
    }

    async analyse(bucket: S3Bucket, key: string, features?: FeatureType[]): Promise<AnalyzeIDCommandOutput> {
        const params: AnalyzeIDCommandInput = {
            DocumentPages: [
                {
                    S3Object: {
                        Bucket: bucket,
                        Name: key
                    }
                }
            ]
        }
        try {
            const cmd = new AnalyzeIDCommand(params);
            return await this.getClient().send(cmd);
        } catch (error) {
            throw new Error(`Textract analysis failed: ${error.message}`);
        }
    }

    extractFullNameFromLicenceData(data: IdentityDocumentField[]): string {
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

        // Helper function to clean names by removing a part from others
        const cleanName = (namesToRemove: string[], targetName: string) => {
            let cleanedName = targetName;
            namesToRemove.forEach((name) => {
                if (cleanedName.includes(name)) {
                    cleanedName = cleanedName.replace(name, '').trim();
                }
            });
            return cleanedName;
        };

        // Clean all name parts from each other to avoid redundancy
        const cleanedFirstName = cleanName([middleName, lastName], firstName);
        const cleanedMiddleName = cleanName(
            [cleanedFirstName, lastName],
            middleName,
        );
        const cleanedLastName = cleanName(
            [cleanedFirstName, cleanedMiddleName],
            lastName,
        );

        // Build the full name dynamically and filter out any empty parts
        const fullNameParts: string[] = [
            cleanedFirstName,
            cleanedMiddleName,
            cleanedLastName,
        ].filter(Boolean);

        // Return the full name as a single string, joining parts with a space
        return fullNameParts.join(' ').trim();
    }
}