import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SessionStatusEnum } from '../enums/sessions.enum';
import { CUSTOM_COLLECTION_NAME_USER_SESSION } from '../constants/custom_collection_names.constants';

export type UserSessionDocument = HydratedDocument<UserSession>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_USER_SESSION,
})
export class UserSession {
  @Prop({
    type: Types.ObjectId,
    required: true,
  })
  ownership: Types.ObjectId;

  @Prop({
    enum: SessionStatusEnum,
    default: SessionStatusEnum.VALID,
  })
  status: SessionStatusEnum;

  @Prop({ trim: true })
  fcm?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);
