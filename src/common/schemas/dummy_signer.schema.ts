import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { CUSTOM_COLLECTION_NAME_DUMMY_SIGNER } from '../constants/custom_collection_names.constants';
import { HydratedDocument } from 'mongoose';

export type DummySignerDocument = HydratedDocument<DummySigner>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_DUMMY_SIGNER,
})
export class DummySigner {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, lowercase: true, unique: true })
  email: string;

  @Prop({ required: true })
  signature_src: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const DummySignerSchema = SchemaFactory.createForClass(DummySigner);
