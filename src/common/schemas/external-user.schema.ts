import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { CUSTOM_COLLECTION_NAME_EXTERNAL_USER } from '../constants/custom_collection_names.constants';
import { BaseUser } from './common/base_user.schema';
import { HydratedDocument, Types } from 'mongoose';

export type ExternalUserDocument = HydratedDocument<ExternalUser>;

@Schema({ timestamps: true, collection: CUSTOM_COLLECTION_NAME_EXTERNAL_USER })
export class ExternalUser extends BaseUser {
    @Prop()
    ext_ref?: Types.ObjectId;
}

export const ExternalUserSchema = SchemaFactory.createForClass(ExternalUser);
