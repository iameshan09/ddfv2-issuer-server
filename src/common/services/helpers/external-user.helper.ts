import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Mode } from 'fs';
import { FilterQuery, Model, PopulateOptions, Types } from 'mongoose';
import { ExternalUserFilter } from 'src/common/interfaces/filters/external-user.filter.interface';
import {
  ExternalUser,
  ExternalUserDocument,
} from 'src/common/schemas/external-user.schema';
import ExternalUserNotFound from 'src/common/exceptions/http/external-user/external-user-not-found.exception';
import { CustomPopulateOptions } from 'src/common/types/mongoose.types';
import BaseUserEmailAlreadyExistsException from 'src/common/exceptions/http/base-user/base-user-email-already-exists.exception';
import { toObjectId } from 'src/utils/string.utils';
import { DeprycatedRequest } from 'src/common/interfaces/requests.interfaces';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';

@Injectable()
export class ExternalUserHelper {
  constructor(
    @InjectModel(ExternalUser.name) private readonly model: Model<ExternalUser>,
  ) { }

  async findFilter(
    filter: ExternalUserFilter,
    logic: 'or' | 'and' = 'and',
  ): Promise<ExternalUserDocument[]> {
    const query = this.buildInternalUserQuery(filter);
    return await this.model.find(query).exec();
  }

  private buildInternalUserQuery(
    filter: ExternalUserFilter,
    logic: 'or' | 'and' = 'and',
  ) {
    const conditions: FilterQuery<ExternalUserDocument>[] = [];

    if (filter.email) {
      conditions.push({ email: { $regex: new RegExp(filter.email, 'i') } });
    }

    if (filter.firstname) {
      conditions.push({
        firstName: { $regex: new RegExp(filter.firstname, 'i') },
      });
    }

    if (filter.lastname) {
      conditions.push({
        lastName: { $regex: new RegExp(filter.lastname, 'i') },
      });
    }

    if (filter.isActive !== undefined) {
      conditions.push({ isActive: filter.isActive });
    }

    if (filter._id) {
      conditions.push({ _id: new Types.ObjectId(filter._id) });
    }

    if (logic === 'or' && conditions.length > 0) {
      return { $or: conditions };
    }

    // Default to AND logic by merging all conditions
    const query: FilterQuery<ExternalUserDocument> = {};
    for (const condition of conditions) {
      Object.assign(query, condition);
    }

    return query;
  }

  async validateRegistration(email: string) {
    const exist = await this.findFilter({ email }, 'or');
    if (exist.some((user) => user.email === email.toLowerCase())) {
      throw new BaseUserEmailAlreadyExistsException(
        `A user with email '${email}' already exists.`,
      );
    }
  }

  async findByIdOrThrow<T = ExternalUserDocument>(
    id: string | Types.ObjectId,
    populate?: CustomPopulateOptions,
  ): Promise<T> {
    const query = this.model.findById(id);
    if (populate) {
      query.populate(populate);
    }
    const user = await query.exec();
    if (!user) {
      throw new ExternalUserNotFound(
        `External User Record from ${id} not found`,
      );
    }
    return user as T;
  }

  async findMultipleByIdOrThrow(
    ids: (string | Types.ObjectId)[],
  ): Promise<ExternalUserDocument[]> {
    const $in = ids.map((id) =>
      typeof id === 'string' ? new Types.ObjectId(id) : id,
    );
    const users = await this.model.find({ _id: { $in } });
    if (users.length !== ids.length) {
      const missingIds = ids.filter(
        (id) => !users.some((user) => user._id.equals(id)),
      );
      throw new ExternalUserNotFound(
        `External User Record from ${missingIds.join(', ')} not found`,
      );
    }
    return users;
  }

  async findByEmailOrThrow(email: string): Promise<ExternalUserDocument> {
    const user = await this.model.findOne({ email });
    if (!user) {
      throw new ExternalUserNotFound(
        `External User Record from ${email} not found`,
      );
    }
    return user;
  }

  async findByEmailOrNull(email: string): Promise<ExternalUserDocument | null> {
    return await this.model.findOne({ email })
  }

  async findByExternalRefIdOrNull(externalRef: string): Promise<ExternalUserDocument | null> {
    const id = toObjectId(externalRef);
    return await this.model.findOne({ ext_ref: id });
  }

  async findByExternalRefIdOrThrow(externalRef: string): Promise<ExternalUserDocument> {
    const id = toObjectId(externalRef);
    const user = await this.model.findOne({ ext_ref: id });
    if (!user) {
      throw new ExternalUserNotFound(
        `External User Record from ${externalRef} not found`,
      );
    }
    return user;
  }

  async generateTokenGenericAuthHeader(request: Partial<DeprycatedRequest<ExternalSigningEventTokenPayload>>) {
    const deprycated = request.decrypted;
    if (!deprycated) return;
    const user = await this.findByExternalRefIdOrThrow(deprycated.extRef)
    request.auth = { sub: user._id.toString() };
  }
}
