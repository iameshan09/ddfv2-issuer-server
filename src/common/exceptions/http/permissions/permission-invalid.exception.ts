import PermissionExceptionType from "src/common/enums/exceptions/permissions-exception-type.enum";
import { BadRequestException } from "../bad-request.exception";

export class PermissionsInvalidDataFoundException extends BadRequestException {
    constructor(
        message: string,
        type: string = PermissionExceptionType.PERMISSION_INVALID,
    ) {
        super(message, type);
    }
}