import { CustomAnalysisType } from "src/common/enums/custom-kyc-types.enum";
import NicVerificationStatus from "src/common/enums/nic-verification-status.enum";

export interface KYCCachedData {
    no: string;
    name: string;
    frontKey: string;
    documentType: CustomAnalysisType;
    backKey?: string;
}

export interface KYCStatusResponse {
    status: NicVerificationStatus;
    verifiedName?: string;
    verifiedIdentity?: string;
    documentType?: CustomAnalysisType;
    frontKey?: string;
    backKey?: string;
}