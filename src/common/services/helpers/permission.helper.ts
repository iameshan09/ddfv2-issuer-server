import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { GlobalPermissions } from 'src/common/enums/global-permissions.enum';
import { PermissionsInvalidDataFoundException } from 'src/common/exceptions/http/permissions/permission-invalid.exception';
import { PermissionsNotFoundException } from 'src/common/exceptions/http/permissions/permission-notfound.exception';
import { PermissionFilter } from 'src/common/interfaces/filters/permission.filter.interface';
import {
  PermissionGroup,
  PermissionGroupDocument,
} from 'src/common/schemas/permission-group.schema';
import id from 'zod/v4/locales/id.cjs';

@Injectable()
export class PermissionHelper {
  constructor(
    @InjectModel(PermissionGroup.name)
    private readonly model: Model<PermissionGroup>,
  ) {}

  async findByFilter(
    filter: PermissionFilter,
  ): Promise<PermissionGroupDocument[]> {
    const query: FilterQuery<PermissionGroupDocument> = {};

    if (filter.name) {
      query.name = { $regex: new RegExp(filter.name, 'i') };
    }
    if (filter.isActive !== undefined) {
      query.isActive = filter.isActive;
    }
    const result = await this.model.find(query);
    return result;
  }

  async findDefaultPermission(): Promise<PermissionGroupDocument> {
    const group = await this.findByFilter({
      isActive: true,
      isSystemGenerated: true,
    });
    if (!group) {
      throw new PermissionsNotFoundException(
        `Default Permission Group notfound or damage please contact service provider`,
      );
    }
    return group[0];
  }

  async checkPermissionsIds(ids: Types.ObjectId[]) {
    const groups = await this.model.find({ _id: { $in: ids } });
    if (ids.length !== groups.length) {
      throw new PermissionsInvalidDataFoundException(
        `Invalid Permission Groups available in list`,
      );
    }
  }
}
