import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { CUSTOM_COLLECTION_NAME_DOC_CATEGORY } from '../constants/custom_collection_names.constants';
import { InternalUser } from './internal-user.schema';
import { HydratedDocument } from 'mongoose';

export type DocCategoryDocument = HydratedDocument<DocCategory>;

@Schema({
  collection: CUSTOM_COLLECTION_NAME_DOC_CATEGORY,
  timestamps: true,
})
export class DocCategory extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, ref: InternalUser.name })
  createdBy: Types.ObjectId;
}

export const DocCategorySchema = SchemaFactory.createForClass(DocCategory);
