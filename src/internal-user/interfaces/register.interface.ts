import { Types } from 'mongoose';
import { InternalUserType } from 'src/common/enums/user-type.enum';
import UserRegistrationCallData from 'src/common/interfaces/user-registration-call-data.interface';

export interface InternalUserRegistrationCalldata
  extends UserRegistrationCallData {
  permissionGroups: Types.ObjectId[];
  type?: InternalUserType;
}

export interface InternalOnboardMailContext {
  recipient: string;
  from: string;
  href: string;
}
