import PermissionExceptionType from 'src/common/enums/exceptions/permissions-exception-type.enum';
import { BadRequestException } from '../bad-request.exception';

class PermissionGroupNameNotAllowedException extends BadRequestException {
  constructor(
    message: string,
    type = PermissionExceptionType.PERMISSION_GROUP_NAME_NOT_ALLOWED,
  ) {
    super(message, type);
  }
}

export default PermissionGroupNameNotAllowedException;
