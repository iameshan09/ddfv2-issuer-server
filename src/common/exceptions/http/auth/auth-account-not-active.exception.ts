import { UnauthorizedException } from '../unauthorized.exception';
import AuthExceptionType from 'src/common/enums/exceptions/auth-exception-type.enum';

class AuthAccountNotActiveException extends UnauthorizedException {
  constructor(
    message: string,
    type: string = AuthExceptionType.ACCOUNT_NOT_ACTIVE,
  ) {
    super(message, type);
  }
}

export default AuthAccountNotActiveException;
