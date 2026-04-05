import {
    AnalyzeDocumentCommandOutput,
    AnalyzeIDCommandOutput,
    FeatureType,
    TextractClient,
} from '@aws-sdk/client-textract';
import { ConfigService } from '@nestjs/config';
import { S3Bucket } from 'src/common/enums/s3_bucket.enum';

export default abstract class DocumentExtractor {
    private client: TextractClient;
    constructor(private config: ConfigService) {
        this.client = new TextractClient({ region: this.config.get<string>('AWS_REGION') })
    }

    protected getClient(): TextractClient {
        return this.client;
    }

    abstract analyse(bucket: S3Bucket, key: string, features?: FeatureType[]): Promise<AnalyzeDocumentCommandOutput | AnalyzeIDCommandOutput>
}