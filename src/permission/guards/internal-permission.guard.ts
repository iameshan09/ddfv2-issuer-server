import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { PermissionType } from 'src/permission/generated/permissions.enum';
import { PERMISSION_KEY } from 'src/permission/permission.decorator';
import AuthStrategyEnum from 'src/common/enums/auth_strategy.enum';
import { Observable } from 'rxjs';
import { BaseUserWithPermissionGroups } from 'src/common/interfaces/base-user-schema.interfaces';

@Injectable()
export default class InternalPermissionGuard extends AuthGuard(
  AuthStrategyEnum.RBAC_INTERNAL_USER,
) {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    if (!user) {
      throw info;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<
      PermissionType[]
    >(PERMISSION_KEY, [context.getHandler(), context.getClass()]);
    if (Array.isArray(requiredPermissions) && requiredPermissions.length) {
      const authenticatedUser = user as BaseUserWithPermissionGroups;
      const userPermissions = authenticatedUser?.permissionGroups.flatMap(
        (role) => role.permissions,
      );

      const hasPermission = requiredPermissions.some((p) =>
        userPermissions.includes(p),
      );

      if (!hasPermission) {
        throw new UnauthorizedException('Insufficient permissions');
      }
    }
    return user;
  }
}
