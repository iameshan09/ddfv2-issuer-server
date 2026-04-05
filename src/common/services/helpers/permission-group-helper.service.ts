import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import PermissionGroupNotFoundException from 'src/common/exceptions/http/permissions/permission-group-not-found.exception';
import UserRoleSystemRoleCannotBeRemovedException from 'src/common/exceptions/http/user-role/user-role-system-role-cannot-be-removed.exception';
import UserRoleSystemRoleCannotBeTransferredException from 'src/common/exceptions/http/user-role/user-role-system-role-cannot-be-transferred.exception';
import {
  PermissionGroup,
  PermissionGroupDocument,
} from 'src/common/schemas/permission-group.schema';

@Injectable()
class PermissionGroupHelper {
  constructor(
    @InjectModel(PermissionGroup.name)
    private readonly model: Model<PermissionGroup>,
  ) {}

  async findByIdOrThrow(id: string) {
    const permissionGroup = await this.model.findById(id);
    if (!permissionGroup) {
      throw new PermissionGroupNotFoundException('Permission Group not found');
    }
    return permissionGroup;
  }

  async findMultipleByIdOrThrow(
    ids: (string | Types.ObjectId)[],
  ): Promise<{ result: PermissionGroupDocument[]; ids: Types.ObjectId[] }> {
    const $in = ids.map((id) =>
      typeof id === 'string' ? new Types.ObjectId(id) : id,
    );
    const result = await this.model.find({ _id: { $in } });
    const missingIds = ids.filter(
      (id) => !result.some((permissionGroup) => permissionGroup._id.equals(id)),
    );
    if (missingIds.length) {
      throw new PermissionGroupNotFoundException(
        `Permission Group Record from ${missingIds.join(', ')} not found`,
      );
    }
    return { result, ids: $in };
  }

  async validateRoleGrant(newRoles: string[], currentRoles: Types.ObjectId[]) {
    const { ids } = await this.findMultipleByIdOrThrow(newRoles);

    const adminRole = await this.model.findOne({
      isSystemGenerated: true,
    });

    if (adminRole) {
      if (currentRoles.some((e) => adminRole._id.equals(e))) {
        if (!newRoles.includes(adminRole._id.toString()))
          throw new UserRoleSystemRoleCannotBeRemovedException(
            `Removing system generated role is not allowed`,
          );
      } else {
        if (newRoles.some((e) => adminRole._id.equals(e))) {
          throw new UserRoleSystemRoleCannotBeTransferredException(
            `Transferring system generated role is not allowed`,
          );
        }
      }
    }

    return ids;
  }
}

export default PermissionGroupHelper;
