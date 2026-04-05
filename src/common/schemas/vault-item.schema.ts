import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { HydratedDocument } from 'mongoose';
import { EndorsementMetadata } from './doc-endorsement-metadata.schema';
import { CUSTOM_COLLECTION_NAME_VAULT_ITEMS } from '../constants/custom_collection_names.constants';

export type VaultItemDocument = HydratedDocument<VaultItem>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_VAULT_ITEMS,
})
export class VaultItem extends EndorsementMetadata {
  @Prop({ required: true })
  int_ref: Types.ObjectId;

  @Prop({ required: true })
  owner: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  category?: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export const VaultItemSchema = SchemaFactory.createForClass(VaultItem);
