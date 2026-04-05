import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import NotificationStatusEnum from '../enums/notification_status.enum';
import Severity from '../enums/severity.enum';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true, trim: true })
  notifier: string;

  @Prop({
    type: Types.ObjectId,
    required: true,
  })
  to: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({
    trim: true,
    enum: NotificationStatusEnum,
    default: NotificationStatusEnum.UNREAD,
  })
  status: string;

  @Prop({
    trim: true,
    enum: Severity,
    default: Severity.INFO,
  })
  severity: string;

  @Prop({ trim: true })
  view?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
