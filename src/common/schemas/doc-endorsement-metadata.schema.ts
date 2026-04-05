import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import DConfigType from '../enums/d-config-type.enum';
import PersistedDConfig from './persisted_d_config.schema';
import { Types } from 'mongoose';

@Schema()
export class EndorsementMetadata {
  @Prop({ required: true })
  org: Types.ObjectId;

  @Prop({ required: true })
  sha256: string;

  @Prop({ required: true })
  encPass: string;

  @Prop({ required: true })
  salt: string;

  @Prop({ required: true })
  iv: string;

  @Prop({ required: true })
  cid: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({ required: true })
  endorsedAt: Date;

  @Prop({ type: PersistedDConfig })
  dConfig: PersistedDConfig;

  @Prop()
  txHash?: string;

  @Prop()
  messageTxId?: string;

  @Prop()
  auditLogFileUrl?: string;
}

export const DocEndorsementMetadataSchema =
  SchemaFactory.createForClass(EndorsementMetadata);
