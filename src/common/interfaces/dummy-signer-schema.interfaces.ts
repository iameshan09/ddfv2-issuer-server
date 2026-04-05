import { DummySignerDocument } from '../schemas/dummy_signer.schema';

interface DummySignerReduced
  extends Pick<DummySignerDocument, '_id' | 'name' | 'signature_src'> {}

export type { DummySignerReduced };
