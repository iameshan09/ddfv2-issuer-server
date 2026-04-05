import { SetMetadata } from '@nestjs/common';
import { Permission } from './generated/permissions.enum';

// Define a metadata key for storing required permissions
export const PERMISSION_KEY = 'permissions';

/**
 * A decorator function to attach required permissions to route handlers.
 * This metadata is later retrieved in the PermissionsGuard to enforce access control.
 *
 * @param permissions - A list of required permissions for the route.
 * @returns A metadata decorator that stores the permissions under the PERMISSION_KEY.
 */
export const RequiredPermissions = (
  ...permissions: [Permission, ...Permission[]]
) => SetMetadata(PERMISSION_KEY, permissions);
