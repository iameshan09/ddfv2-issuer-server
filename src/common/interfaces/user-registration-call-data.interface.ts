import { Types } from 'mongoose';

interface UserRegistrationCallData {
  firstName: string;
  lastName: string;
  email: string;
  //permissionGroups: Types.ObjectId[];
}

export default UserRegistrationCallData;
