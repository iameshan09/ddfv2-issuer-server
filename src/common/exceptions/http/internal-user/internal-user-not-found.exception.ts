import InternalUserExceptionType from 'src/common/enums/exceptions/internal-user-exception-type.enum';
import { NotFoundException } from '../not-found.exception';

class InternalUserNotFound extends NotFoundException {
  constructor(
    message: string,
    type: string = InternalUserExceptionType.EXTERNAL_USER_NOT_FOUND,
  ) {
    super(message, type);
  }
}

export default InternalUserNotFound;
