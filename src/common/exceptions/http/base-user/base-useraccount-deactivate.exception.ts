import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ForbiddenException } from '../forbidden.exception';

class AccountDeactivateException extends ForbiddenException {
  constructor(
    message: string,
    type = BaseUserExceptionType.ACCOUNT_DEACTIVATE,
  ) {
    super(message, type);
  }
}

export default AccountDeactivateException;
