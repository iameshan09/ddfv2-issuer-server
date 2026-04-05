import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Address, AddressSchema } from './common/address.schema';
import { HydratedDocument } from 'mongoose';
import { OrganizationType } from '../enums/organization-type.enum';
import Dconfig from './d-config.schema';

export type OrganizationDocument = HydratedDocument<Organization>;

@Schema({ timestamps: true })
export class Organization {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  name: string;

  @Prop({
    enum: OrganizationType,
    required: true,
  })
  organizationType: OrganizationType;

  @Prop({
    default: true,
  })
  isActive: boolean;

  @Prop({ type: Dconfig })
  dConfig: Dconfig;

  createdAt: Date;
  updateAt: Date;

  @Prop({
    trim: true,
    lowercase: true,
  })
  email?: string;

  @Prop({ type: AddressSchema })
  address?: Address;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);
