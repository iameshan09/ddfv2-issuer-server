import { NotFoundException } from '../not-found.exception';
import ExternalUserExceptionType from 'src/common/enums/exceptions/external-user-exception-type.enum';

class ExternalUserNotFound extends NotFoundException {
  constructor(
    message: string,
    type: string = ExternalUserExceptionType.EXTERNAL_USER_NOT_FOUND,
  ) {
    super(message, type);
  }
}

export default ExternalUserNotFound;
