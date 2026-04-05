import PermissionExceptionType from 'src/common/enums/exceptions/permissions-exception-type.enum';
import { BadRequestException } from '../bad-request.exception';

class PermissionGroupNameAlreadyExistsException extends BadRequestException {
  constructor(
    message: string,
    type = PermissionExceptionType.PERMISSION_GROUP_NAME_ALREADY_EXISTS,
  ) {
    super(message, type);
  }
}

export default PermissionGroupNameAlreadyExistsException;
