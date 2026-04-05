import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CustomAnalysisType } from "src/common/enums/custom-kyc-types.enum";
import DocumentExtractor from "./extractor";
import LicenceAnalysisExtractor from "./extractors/licence";
import PassportAnalysisExtractor from "./extractors/passport";
import DocumentAnalysisExtractor from "./extractors/document";

@Injectable()
export class DocumentTextractionFactoryService {
    constructor(private config: ConfigService) { }
    createExtractor(type: CustomAnalysisType): DocumentExtractor {
        switch (type) {
            case CustomAnalysisType.DRIVING_LICENSE:
                return new LicenceAnalysisExtractor(this.config);
            case CustomAnalysisType.PASSPORT:
                return new PassportAnalysisExtractor(this.config);
            case CustomAnalysisType.DEFAULT:
                return new DocumentAnalysisExtractor(this.config);
            default:
                throw new Error('Unsupported analysis type')
        }
    }
}