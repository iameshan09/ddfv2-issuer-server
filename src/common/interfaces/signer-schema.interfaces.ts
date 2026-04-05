import { SignerDocument } from '../schemas/signer.schema';

interface SignerReducedV1
  extends Pick<SignerDocument, '_id' | 'signature_src'> {}

export { SignerReducedV1 };
