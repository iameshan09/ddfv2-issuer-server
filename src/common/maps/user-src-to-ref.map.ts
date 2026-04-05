import UserSrc from '../enums/user_src.enum';
import { ExternalUser } from '../schemas/external-user.schema';
import { InternalUser } from '../schemas/internal-user.schema';

const userSrcToRefMap = {
  [UserSrc.INTERNAL]: InternalUser.name,
  [UserSrc.EXTERNAL]: ExternalUser.name,
};

export default userSrcToRefMap;
