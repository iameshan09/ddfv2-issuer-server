import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { CUSTOM_COLLECTION_NAME_INTERNAL_USER } from '../constants/custom_collection_names.constants';
import { BaseUser } from './common/base_user.schema';
import { HydratedDocument, Types } from 'mongoose';
import { InternalUserType } from '../enums/user-type.enum';
import { VerifiedEmail } from './common/verified_email.schema';
import PasswordAdded from './common/password_added.schema';
import { PermissionGroup } from './permission-group.schema';
import NicVerification from './common/nic-verification.schema';
import NicVerificationStatus from '../enums/nic-verification-status.enum';

export type InternalUserDocument = HydratedDocument<InternalUser>;

@Schema({ timestamps: true, collection: CUSTOM_COLLECTION_NAME_INTERNAL_USER })
export class InternalUser extends BaseUser {
  @Prop({ enum: InternalUserType, default: InternalUserType.Regular })
  type: InternalUserType;

  @Prop({ default: { isAdded: false } })
  passwordAdded: PasswordAdded;

  @Prop({
    type: [{ type: Types.ObjectId, ref: PermissionGroup.name }],
    required: true,
    validate: [
      (val: Types.ObjectId[]) => val.length > 0,
      'At least one permission group is required.',
    ],
  })
  permissionGroups: Types.ObjectId[];

  @Prop({ trim: true })
  password?: string;

  createdAt: Date;

  updatedAt: Date;
}

export const InternalUserSchema = SchemaFactory.createForClass(InternalUser);
