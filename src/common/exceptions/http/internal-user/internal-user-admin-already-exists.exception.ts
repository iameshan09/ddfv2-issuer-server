import InternalUserExceptionType from 'src/common/enums/exceptions/internal-user-exception-type.enum';
import { ConflictException } from '../conflict.exception';

class InternalUserAdminAlreadyExistsException extends ConflictException {
  constructor(
    message: string,
    type = InternalUserExceptionType.ADMIN_ALREADY_EXISTS,
  ) {
    super(message, type);
  }
}

export default InternalUserAdminAlreadyExistsException;
