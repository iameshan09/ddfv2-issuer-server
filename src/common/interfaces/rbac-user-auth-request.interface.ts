import { Request } from 'express';
import { AuthUser } from './auth-module.interfaces';

interface RbacUserAuthRequest extends Request {
  user: AuthUser;
}

export default RbacUserAuthRequest;
