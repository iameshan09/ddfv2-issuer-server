import AuthExceptionType from 'src/common/enums/exceptions/auth-exception-type.enum';
import { UnauthorizedException } from '../unauthorized.exception';

class AuthInvalidSigninCredentialsException extends UnauthorizedException {
  constructor(
    message: string,
    type: string = AuthExceptionType.INVALID_SIGNIN_CREDENTIALS,
  ) {
    super(message, type);
  }
}

export default AuthInvalidSigninCredentialsException;
