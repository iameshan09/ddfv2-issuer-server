import CommonExceptionType from 'src/common/enums/exceptions/common_exception_type.enum';
import { UnauthorizedException } from './unauthorized.exception';

class UnauthorizedUserException extends UnauthorizedException {
  constructor(message: string) {
    super(message, CommonExceptionType.UNAUTHORIZED_USER);
  }
}

class ResourceNotBelongToUserException extends UnauthorizedException {
  constructor(message: string) {
    super(message, CommonExceptionType.RESOURCE_NOT_BELONG_TO_USER);
  }
}

export { UnauthorizedUserException, ResourceNotBelongToUserException };
