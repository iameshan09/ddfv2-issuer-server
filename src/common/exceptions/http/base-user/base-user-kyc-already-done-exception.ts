import BaseUserExceptionType from 'src/common/enums/exceptions/base-user-exception-type.enum';
import { ConflictException } from '../conflict.exception';

class BaseUserKYCAlreadyDoneException extends ConflictException {
    constructor(
        message: string,
        type = BaseUserExceptionType.KYC_ALREADY_DONE,
    ) {
        super(message, type);
    }
}

export default BaseUserKYCAlreadyDoneException;
