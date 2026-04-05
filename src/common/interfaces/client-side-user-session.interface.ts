import { BaseUserDocument } from '../schemas/common/base_user.schema';

interface ClientSession
  extends Pick<BaseUserDocument, 'firstName' | 'lastName' | 'email'> {
  id: string;
  fcm?: string;
  signer?: string;
  kyc: boolean;
}

export default ClientSession;
