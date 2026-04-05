import PermissionExceptionType from 'src/common/enums/exceptions/permissions-exception-type.enum';
import { NotFoundException } from '../not-found.exception';

class PermissionGroupNotFoundException extends NotFoundException {
  constructor(
    message: string,
    type = PermissionExceptionType.PERMISSION_GROUP_NOT_FOUND,
  ) {
    super(message, type);
  }
}

export default PermissionGroupNotFoundException;
