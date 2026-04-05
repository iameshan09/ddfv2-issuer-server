import { ExternalUserDocument } from '../schemas/external-user.schema';
import { PermissionGroupDocument } from '../schemas/permission-group.schema';

interface ExternalUserWithPermissionGroups
  extends Omit<ExternalUserDocument, 'permissionGroups'> {
  permissionGroups: PermissionGroupDocument[];
}

export { ExternalUserWithPermissionGroups };
