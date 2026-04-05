import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtAction } from '../enums/jwt.action.enum';
import { JwtUtilService } from '../services/jwt-util.service';
import { ActionTokenRequest } from '../interfaces/requests.interfaces';

const ACTION_TOKEN_PROPERTY = 'x-action-token';

export function ActionVerifiedGuardFactory(
  expectedAction: JwtAction,
  paramProperty?: string,
): any {
  @Injectable()
  class ActionVerifiedGuard implements CanActivate {
    constructor(private readonly jwtUtil: JwtUtilService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      let token =
        request.headers[ACTION_TOKEN_PROPERTY] ||
        request.headers[ACTION_TOKEN_PROPERTY.toLowerCase()];

      if (!token && paramProperty && request.params?.[paramProperty]) {
        token = request.params[paramProperty];
      }

      if (!token) {
        throw new UnauthorizedException('Missing action token');
      }

      const verified = await this.jwtUtil.decode(token);

      if (verified.action !== expectedAction) {
        throw new ForbiddenException(
          `Action ${verified.action} is not allowed`,
        );
      }

      const payload: Partial<ActionTokenRequest> = {
        auth: {
          sub: verified.sub,
          action: verified.action as JwtAction,
        },
      };

      request.auth = payload.auth;
      return true;
    }
  }

  return ActionVerifiedGuard;
}
