import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ConflictException } from '../conflict.exception';

class BaseUserEmailAlreadyExistsException extends ConflictException {
  constructor(
    message: string,
    type = BaseUserExceptionType.EMAIL_ALREADY_EXISTS,
  ) {
    super(message, type);
  }
}

export default BaseUserEmailAlreadyExistsException;
