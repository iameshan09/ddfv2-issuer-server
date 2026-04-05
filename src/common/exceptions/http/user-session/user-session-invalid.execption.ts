import UserSessionExceptionType from 'src/common/enums/exceptions/user-session-execption-type.enum';
import { BadRequestException } from '../bad-request.exception';

class UserSessionInvalidException extends BadRequestException {
  constructor(message: string) {
    super(message, UserSessionExceptionType.USER_SESSION_INVALID);
  }
}

export default UserSessionInvalidException;
