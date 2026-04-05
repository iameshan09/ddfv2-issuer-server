import UserSessionExceptionType from 'src/common/enums/exceptions/user-session-execption-type.enum';
import { NotFoundException } from '../not-found.exception';

class UserSessionNotFoundException extends NotFoundException {
  constructor(message: string) {
    super(message, UserSessionExceptionType.USER_SESSION_NOT_FOUND);
  }
}

export default UserSessionNotFoundException;
