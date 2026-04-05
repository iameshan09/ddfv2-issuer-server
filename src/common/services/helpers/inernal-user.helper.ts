import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, PopulateOptions, Types } from 'mongoose';
import { InternalUserType } from 'src/common/enums/user-type.enum';
import InternalUserAdminAlreadyExistsException from 'src/common/exceptions/http/internal-user/internal-user-admin-already-exists.exception';
import BaseUserEmailAlreadyExistsException from 'src/common/exceptions/http/base-user/base-user-email-already-exists.exception';
import { InternalUserFilter } from 'src/common/interfaces/filters/internal-user.filter.interface';
import {
  InternalUser,
  InternalUserDocument,
} from 'src/common/schemas/internal-user.schema';
import { CustomPopulateOptions } from 'src/common/types/mongoose.types';
import InternalUserNotFound from 'src/common/exceptions/http/internal-user/internal-user-not-found.exception';

@Injectable()
export class InternalUserHelper {
  constructor(
    @InjectModel(InternalUser.name) private readonly model: Model<InternalUser>,
  ) {}

  async findFilter(
    filter: InternalUserFilter,
    logic: 'or' | 'and' = 'and',
  ): Promise<InternalUserDocument[]> {
    const query = this.buildInternalUserQuery(filter);
    return await this.model.find(query).exec();
  }

  async find(filter: InternalUserFilter): Promise<InternalUserDocument | null> {
    const query = this.buildInternalUserQuery(filter);
    return await this.model.findOne(query).exec();
  }

  async validateRegistration(
    email: string,
    type: InternalUserType = InternalUserType.Regular,
  ) {
    const exist = await this.findFilter({ email, type }, 'or');
    if (exist.some((user) => user.email === email.toLowerCase())) {
      throw new BaseUserEmailAlreadyExistsException(
        `A user with email '${email}' already exists.`,
      );
    }
    if (type === InternalUserType.Admin) {
      if (exist.some((user) => user.type === InternalUserType.Admin)) {
        throw new InternalUserAdminAlreadyExistsException(
          'An admin user already exists. Only one admin is allowed.',
        );
      }
    }
  }

  private buildInternalUserQuery(
    filter: InternalUserFilter,
    logic: 'or' | 'and' = 'and',
  ) {
    const conditions: FilterQuery<InternalUserDocument>[] = [];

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

    if (filter.type) {
      conditions.push({ type: filter.type });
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
    const query: FilterQuery<InternalUserDocument> = {};
    for (const condition of conditions) {
      Object.assign(query, condition);
    }

    return query;
  }

  async findOrThrow(filter: InternalUserFilter): Promise<InternalUserDocument> {
    const query = this.buildInternalUserQuery(filter);
    const user = await this.model.findOne(query);
    if (!user) {
      throw new InternalUserNotFound(`Internal User Record not found`);
    }
    return user;
  }

  async findByIdOrThrow<T = InternalUserDocument>(
    id: string | Types.ObjectId,
    populate?: CustomPopulateOptions,
  ): Promise<T> {
    const query = this.model.findById(id);
    if (populate) {
      query.populate(populate);
    }

    const user = await query.exec();
    if (!user) {
      throw new InternalUserNotFound(
        `Internal User Record from ${id} not found`,
      );
    }
    return user as T;
  }

  async findMultipleByIdOrThrow(
    ids: (string | Types.ObjectId)[],
  ): Promise<InternalUserDocument[]> {
    const $in = ids.map((id) =>
      typeof id === 'string' ? new Types.ObjectId(id) : id,
    );
    const users = await this.model.find({ _id: { $in } });
    if (users.length !== ids.length) {
      const missingIds = ids.filter(
        (id) => !users.some((user) => user._id.equals(id)),
      );
      throw new InternalUserNotFound(
        `Internal User Record from ${missingIds.join(', ')} not found`,
      );
    }
    return users;
  }

  async findByEmailOrThrow(email: string): Promise<InternalUserDocument> {
    const user = await this.model.findOne({ email });
    if (!user) {
      throw new InternalUserNotFound(
        `Internal User Record from ${email} not found`,
      );
    }
    return user;
  }
}
