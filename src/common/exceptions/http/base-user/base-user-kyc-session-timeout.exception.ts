import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ForbiddenException } from '../forbidden.exception';

class BaseUserKYCSessionTimeoutException extends ForbiddenException {
    constructor(
        message: string,
        type = BaseUserExceptionType.KYC_SESSION_TIMEOUT,
    ) {
        super(message, type);
    }
}

export default BaseUserKYCSessionTimeoutException;
