import UserSrc from '../enums/user_src.enum';

interface RbacUserJwtPayload {
  id: string;
  src: UserSrc;
  sessionId: string;
}

export default RbacUserJwtPayload;
