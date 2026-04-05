import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  Permission,
  PermissionType,
} from 'src/permission/generated/permissions.enum';
import { Organization } from './organization.schema';
import { CUSTOM_COLLECTION_NAME_PERMISSION_GROUP } from '../constants/custom_collection_names.constants';

export type PermissionGroupDocument = HydratedDocument<PermissionGroup>;

@Schema({
  timestamps: true,
  collection: CUSTOM_COLLECTION_NAME_PERMISSION_GROUP,
})
export class PermissionGroup {
  @Prop({ required: true, unique: true, trim: true, maxlength: 100 })
  name: string;

  @Prop({ trim: true, maxlength: 255 })
  description?: string;

  @Prop({
    type: [String],
    enum: Permission,
    required: true,
  })
  permissions: PermissionType[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isSystemGenerated: boolean;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const PermissionGroupSchema =
  SchemaFactory.createForClass(PermissionGroup);
