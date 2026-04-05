import OrganizationExceptionType from "src/common/enums/exceptions/organization_exception_type.enum";
import { NotFoundException } from "../not-found.exception";

export class OrganizationNotFoundException extends NotFoundException {
    constructor(
        message: string,
        type: string = OrganizationExceptionType.ORG_NOT_FOUND
    ) {
        super(message, type)
    }
}