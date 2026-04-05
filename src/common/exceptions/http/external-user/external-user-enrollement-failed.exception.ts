import ExternalUserExceptionType from "src/common/enums/exceptions/external-user-exception-type.enum";
import { InternalErrorException } from "../internal-error.exception";

class ExternalUserEnrollementFailedException extends InternalErrorException {
    constructor(
        message: string,
        type = ExternalUserExceptionType.ENROLEMENT_FAILIER
    ) {
        super(message, type);
    }
}

export default ExternalUserEnrollementFailedException;