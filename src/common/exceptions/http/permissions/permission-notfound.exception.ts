import PermissionExceptionType from "src/common/enums/exceptions/permissions-exception-type.enum";
import { NotFoundException } from "../not-found.exception";

export class PermissionsNotFoundException extends NotFoundException {
    constructor(
        message: string,
        type: string = PermissionExceptionType.PERMISSION_NOTFOUND
    ) {
        super(message, type);
    }
}