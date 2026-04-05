import UserSessionExceptionType from 'src/common/enums/exceptions/user-session-execption-type.enum';
import { BadRequestException } from '../bad-request.exception';

class UserSessionExpiredException extends BadRequestException {
  constructor(message: string) {
    super(message, UserSessionExceptionType.USER_SESSION_EXPIRED);
  }
}

export default UserSessionExpiredException;
