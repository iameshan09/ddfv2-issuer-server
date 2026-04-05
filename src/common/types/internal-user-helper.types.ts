import { InternalUserDocument } from "../schemas/internal-user.schema";
import { SignerDocument } from "../schemas/signer.schema";

export type SignPopulatedInternalUserDocument = Omit<InternalUserDocument, 'signer'> & {
    signer?: SignerDocument;
}