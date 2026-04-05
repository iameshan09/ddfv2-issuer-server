import { InternalUserDocument } from '../schemas/internal-user.schema';
import { PermissionGroupDocument } from '../schemas/permission-group.schema';

interface InternalUserWithPermissionGroups
  extends Omit<InternalUserDocument, 'permissionGroups'> {
  permissionGroups: PermissionGroupDocument[];
}

export { InternalUserWithPermissionGroups };
