import PermissionExceptionType from 'src/common/enums/exceptions/permissions-exception-type.enum';
import { BadRequestException } from '../bad-request.exception';

class PermissionGroupSystemPermissionsNotAllowedException extends BadRequestException {
  constructor(
    message: string,
    type = PermissionExceptionType.PERMISSION_GROUP_SYSTEM_PERMISSIONS_NOT_ALLOWED,
  ) {
    super(message, type);
  }
}

export default PermissionGroupSystemPermissionsNotAllowedException;
