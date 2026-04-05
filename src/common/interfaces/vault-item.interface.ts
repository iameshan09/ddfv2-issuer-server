import { Types } from 'mongoose';
import { EndorsementMetadata } from '../schemas/doc-endorsement-metadata.schema';

interface IVaultItem extends EndorsementMetadata {
  int_ref: Types.ObjectId | string;
  title: string;
  owner: Types.ObjectId | string;
}

export default IVaultItem;
