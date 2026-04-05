import { BaseUserWithPermissionGroups } from './base-user-schema.interfaces';
import ClientSession from './client-side-user-session.interface';

interface SignInResponse {
  session: ClientSession;
  token: string;
}

interface AuthUser extends BaseUserWithPermissionGroups {
  sessionId: string;
}

export { SignInResponse, AuthUser };
