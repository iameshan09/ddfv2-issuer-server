import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ConflictException } from '../conflict.exception';

class PasswordAlreadyAddedException extends ConflictException {
  constructor(
    message: string,
    type = BaseUserExceptionType.PASSWORD_ALREADY_ADDED,
  ) {
    super(message, type);
  }
}

export default PasswordAlreadyAddedException;
