import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ForbiddenException } from '../forbidden.exception';

class BaseUserSignatureRequiredException extends ForbiddenException {
  constructor(message: string) {
    super(message, BaseUserExceptionType.SIGN_REQUIRED);
  }
}

export default BaseUserSignatureRequiredException;
