import UserRoleManagementExceptionType from 'src/common/enums/exceptions/user-role-management-exception-type.enum';
import { ForbiddenException } from '../forbidden.exception';

class UserRoleSystemRoleCannotBeTransferredException extends ForbiddenException {
  constructor(
    message: string,
    type = UserRoleManagementExceptionType.USER_ROLE_SYSTEM_ROLE_CANNOT_BE_TRANSFERRED,
  ) {
    super(message, type);
  }
}

export default UserRoleSystemRoleCannotBeTransferredException;
