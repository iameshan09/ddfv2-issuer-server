import NicVerificationStatus from "src/common/enums/nic-verification-status.enum";

export interface IExternalUserEmailVerifiedEvent {
    externalUserEmail: string;
}

export interface IExternalUserAttachmentMessage {
    externalUserEmail: string;
    attachmentId: string;
}

export interface IExternalUserSignatureUpdateEvent {
    externalUserId: string;
    url: string;
}

export interface IExternalUserKYCUpdateEvent {
    externalUserId: string;
    kycStatus: NicVerificationStatus;
}