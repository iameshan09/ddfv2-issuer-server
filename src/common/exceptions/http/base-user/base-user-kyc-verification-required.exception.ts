import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { UnauthorizedException } from '../unauthorized.exception';

class BaseUserKycVerificationRequiredException extends UnauthorizedException {
  constructor(message: string) {
    super(message, BaseUserExceptionType.KYC_VERIFICATION_REQUIRED);
  }
}

export default BaseUserKycVerificationRequiredException;
