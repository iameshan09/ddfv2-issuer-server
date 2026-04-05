import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { StringValue } from 'ms';
import { SessionStatusEnum } from 'src/common/enums/sessions.enum';
import UserSessionExpiredException from 'src/common/exceptions/http/user-session/user-session-expired.execption';
import UserSessionInvalidException from 'src/common/exceptions/http/user-session/user-session-invalid.execption';
import UserSessionNotFoundException from 'src/common/exceptions/http/user-session/user-session-not-found.execption';
import { BaseUserDocument } from 'src/common/schemas/common/base_user.schema';
import {
  UserSession,
  UserSessionDocument,
} from 'src/common/schemas/user-session.schema';
import { getDeadline } from 'src/utils/date.utils';

@Injectable()
export class UserSessionHelperService {
  constructor(
    @InjectModel(UserSession.name)
    private readonly userSessionModel: Model<UserSession>,
  ) {}

  async getFCMsupportedSessions(
    ownership: Types.ObjectId,
    expireIn: StringValue,
  ) {
    return this.userSessionModel.aggregate<UserSessionDocument>([
      {
        $match: {
          ownership,
          status: SessionStatusEnum.VALID,
          createdAt: { $gt: getDeadline(expireIn) },
          fcm: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: '$fcm',
          doc: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: { newRoot: '$doc' },
      },
    ]);
  }

  async createNewSession(ownership: Types.ObjectId) {
    const model = new this.userSessionModel({
      ownership,
    });
    return model.save();
  }

  async getSessionOrNull(query: Types.ObjectId | Partial<UserSession>) {
    if (query instanceof Types.ObjectId) {
      return await this.userSessionModel.findById(query);
    }
    return await this.userSessionModel.findOne(query);
  }

  async updateSessionById(id: Types.ObjectId, update: Partial<UserSession>) {
    return this.userSessionModel.findByIdAndUpdate(id, update, { new: true });
  }

  async findByIdOrThrow(
    id: Types.ObjectId | string,
  ): Promise<UserSessionDocument> {
    const session = await this.userSessionModel.findById(id);
    if (!session) {
      throw new Error('Session not found');
    }
    return session;
  }

  async getValidSessionByIdOrThrow(
    id: Types.ObjectId | string,
    expireIn: StringValue,
  ) {
    const session = await this.userSessionModel.findById(id);
    if (!session) {
      throw new UserSessionNotFoundException('Session not found');
    }
    if (session.status !== SessionStatusEnum.VALID) {
      throw new UserSessionInvalidException('Session is not valid');
    }
    if (
      new Date(session.createdAt).getTime() < getDeadline(expireIn).getTime()
    ) {
      throw new UserSessionExpiredException('Session is expired');
    }
    return session;
  }
}
