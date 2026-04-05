import { Injectable, OnModuleInit } from '@nestjs/common';
import { PermissionService } from './permission.service';
import { PermissionHelper } from 'src/common/services/helpers/permission.helper';
import { GlobalPermissions } from 'src/common/enums/global-permissions.enum';
import { InjectModel } from '@nestjs/mongoose';
import { PermissionGroup } from 'src/common/schemas/permission-group.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import { createCaseInsensitiveExactMatchRegex } from 'src/utils/regex.utils';
import CreatePermissionGroupDto from '../dto/create.dto';
import { PermissionType } from '../generated/permissions.enum';
import { isEqualIgnoringCase } from 'src/utils/string.utils';
import PermissionGroupNameNotAllowedException from 'src/common/exceptions/http/permissions/permission-group-name-not-allowed.exception';
import PermissionGroupSystemPermissionsNotAllowedException from 'src/common/exceptions/http/permissions/permission-group-system-permissions-not-allowed.exception';
import PermissionGroupNameAlreadyExistsException from 'src/common/exceptions/http/permissions/permission-group-name-already-exists.exception';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { BaseUserWithPermissionGroups } from 'src/common/interfaces/base-user-schema.interfaces';
import UpdatePermissionGroupDto from '../dto/update.dto';
import PermissionGroupNotFoundException from 'src/common/exceptions/http/permissions/permission-group-not-found.exception';
import DEFAULT_SYSYEM_PERMISSIONS from '../constants/default-system-permission.constants';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';

@Injectable()
export class PermissionGroupService
  extends PermissionService
  implements OnModuleInit
{
  constructor(
    private readonly permissionHelper: PermissionHelper,
    private readonly logger: WinstonLoggerService,
    @InjectModel(PermissionGroup.name)
    private readonly model: Model<PermissionGroup>,
  ) {
    super();
  }
  async onModuleInit() {
    try {
      const exist =
        (
          await this.permissionHelper.findByFilter({
            name: GlobalPermissions.Admin,
            isActive: true,
            isSystemGenerated: true,
          })
        ).length > 0;
      if (!exist) {
        await new this.model({
          name: GlobalPermissions.Admin,
          permissions: DEFAULT_SYSYEM_PERMISSIONS,
          isSystemGenerated: true,
        }).save();
      }
    } catch (err) {
      this.logger.error(err);
    }
  }

  async findByName(name: string) {
    return this.model.findOne({
      name: { $regex: createCaseInsensitiveExactMatchRegex(name) },
    });
  }

  async findByNameNotId(name: string, id: Types.ObjectId) {
    return this.model.findOne({
      name: { $regex: createCaseInsensitiveExactMatchRegex(name) },
      _id: { $ne: id },
    });
  }

  async findByIdOrThrow(id: string) {
    const permissionGroup = await this.model.findById(id);
    if (!permissionGroup) {
      throw new PermissionGroupNotFoundException('Permission group not found');
    }
    return permissionGroup;
  }

  private validateAdminPermissionsNotPresent(
    permissions: PermissionType[],
  ): boolean {
    return !DEFAULT_SYSYEM_PERMISSIONS.some((permission) =>
      permissions.includes(permission),
    );
  }

  async create(dto: CreatePermissionGroupDto) {
    if (isEqualIgnoringCase(dto.name, GlobalPermissions.Admin)) {
      throw new PermissionGroupNameNotAllowedException(
        'This name is not allowed',
      );
    }
    if (!this.validateAdminPermissionsNotPresent(dto.permissions)) {
      throw new PermissionGroupSystemPermissionsNotAllowedException(
        'Not premited permission available',
      );
    }
    const isNameAlreadyExists = await this.findByName(dto.name);
    if (isNameAlreadyExists) {
      throw new PermissionGroupNameAlreadyExistsException(
        'This name is already exists',
      );
    }
    const permissions = this.validatePermissionGroup(dto.permissions);
    const permissionGroup = new this.model({
      name: dto.name,
      permissions,
    });
    return permissionGroup.save();
  }

  async getAll(q: BasicPaginationDto) {
    const filter: FilterQuery<PermissionGroup> = {};
    if (q.search)
      filter.name = { $regex: createCaseInsensitiveExactMatchRegex(q.search) };
    const query = this.model.find(filter);
    if (q.skip) query.skip(q.skip);
    if (q.limit) query.limit(q.limit);

    const [total, data] = await Promise.all([
      this.model.countDocuments(filter),
      query.exec(),
    ]);

    return {
      data,
      total,
    };
  }

  async getAllWithoutPagination() {
    return this.model.aggregate([
      {
        $project: {
          id: '$_id',
          label: '$name',
          _id: 0,
        },
      },
    ]);
  }

  async getAllV2() {
    return this.sanitizedPermissions(DEFAULT_SYSYEM_PERMISSIONS);
  }

  getPermissions(user: BaseUserWithPermissionGroups): PermissionType[] {
    const attachedPermissions: PermissionType[] = user.permissionGroups.reduce(
      (a: PermissionType[], b) => a.concat(b.permissions),
      [],
    );

    return [...new Set(attachedPermissions)];
  }

  async getFeaturesList(req: RbacUserAuthRequest) {
    const user = req.user;

    const uniquePermissions = this.getPermissions(user);

    return this.fetchFeaturesList(uniquePermissions);
  }

  async update(id: string, dto: UpdatePermissionGroupDto) {
    const { name, permissions } = dto || {};

    const record = await this.findByIdOrThrow(id);

    const { isSystemGenerated } = record;

    if (
      name &&
      isEqualIgnoringCase(name, GlobalPermissions.Admin) &&
      !isSystemGenerated
    ) {
      throw new PermissionGroupNameNotAllowedException(
        'This name is not allowed',
      );
    }

    if (
      permissions &&
      !isSystemGenerated &&
      !this.validateAdminPermissionsNotPresent(permissions)
    ) {
      throw new PermissionGroupSystemPermissionsNotAllowedException(
        'Not premited permission available',
      );
    }

    if (name) {
      const isNameAlreadyExists = await this.findByNameNotId(name, record._id);
      if (isNameAlreadyExists) {
        throw new PermissionGroupNameAlreadyExistsException(
          'This name is already exists',
        );
      }
      record.name = name;
    }

    if (permissions) {
      let completePermissions = permissions;
      if (isSystemGenerated) {
        completePermissions = completePermissions
          .concat(DEFAULT_SYSYEM_PERMISSIONS)
          .reverse();

        completePermissions = Array.from(new Set(completePermissions));
      }
      record.permissions = this.validatePermissionGroup(completePermissions);
    }

    return record.save();
  }
}
