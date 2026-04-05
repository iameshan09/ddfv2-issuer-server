import { Injectable } from '@nestjs/common';
import { Message } from 'firebase-admin/lib/messaging/messaging-api';
import { FirebaseService } from 'src/firebase/firebase.service';
import {
  FcmNotificationBody,
  NotificationBody,
} from '../interfaces/notification.interfaces';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from '../schemas/notification.schema';
import NotificationStatusEnum from '../enums/notification_status.enum';
import RbacUserAuthRequest from '../interfaces/rbac-user-auth-request.interface';
import { NotificationResponse } from '../types/notification.types';

@Injectable()
class NotificationService {
  constructor(
    private readonly firebaseService: FirebaseService,
    @InjectModel(Notification.name)
    private readonly model: Model<Notification>,
  ) {}

  async send(payload: FcmNotificationBody) {
    const message: Message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      token: payload.token,
    };

    this.firebaseService.messaging
      .send(message)
      .then((response) => {
        console.info(`Successfully sent message: ${response}`);
      })
      .catch((error) => {
        console.error(`Error sending message: ${error}`);
      });
  }

  async sendExternal(payload: FcmNotificationBody) {
    const message: Message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      token: payload.token,
    };

    this.firebaseService.messaging
      .send(message)
      .then((response) => {
        console.info(`Successfully sent message: ${response}`);
      })
      .catch((error) => {
        console.error(`Error sending message: ${error}`);
      });
  }

  async store(body: NotificationBody) {
    const notification = new this.model({
      ...body,
      to: typeof body.to === 'string' ? new Types.ObjectId(body.to) : body.to,
    });
    await notification.save();
  }

  async getNotifications(
    { user }: RbacUserAuthRequest,
    skip: number,
    limit: number,
  ): Promise<NotificationResponse> {
    const toObjectId = new Types.ObjectId(user._id);
    const [counts] = await this.model.aggregate([
      { $match: { to: toObjectId } },
      {
        $group: {
          _id: null,
          docCount: { $sum: 1 },
          unreadCount: {
            $sum: {
              $cond: [
                { $eq: ['$status', NotificationStatusEnum.UNREAD] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const query = this.model.find({ to: toObjectId }).sort({ createdAt: -1 });

    if (skip) query.skip(skip);
    if (limit) query.limit(limit);

    const notifications = await query.exec();

    return {
      docCount: counts?.docCount || 0,
      unreadCount: counts?.unreadCount || 0,
      notifications,
    };
  }

  async readNotifications(ownership: Types.ObjectId, ids: string[]) {
    await this.model.updateMany(
      {
        _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
        to: ownership,
      },
      {
        $set: { status: NotificationStatusEnum.READ },
      },
    );
    return true;
  }
}

export default NotificationService;
