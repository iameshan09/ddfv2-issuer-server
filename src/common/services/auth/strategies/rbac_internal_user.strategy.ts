import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import AuthStrategyEnum from 'src/common/enums/auth_strategy.enum';
import RbacUserJwtPayload from 'src/common/interfaces/rbac_user_jwt_payload.interface';
import { BaseUserWithPermissionGroups } from 'src/common/interfaces/base-user-schema.interfaces';
import { UnauthorizedException } from 'src/common/exceptions/http/unauthorized.exception';
import { AuthService } from '../auth.service';
import UserSrc from 'src/common/enums/user_src.enum';

@Injectable()
class RbacInternalUserStrategy extends PassportStrategy(
  Strategy,
  AuthStrategyEnum.RBAC_INTERNAL_USER,
) {
  constructor(
    private readonly config: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET') as string,
    });
  }

  async validate(
    payload: RbacUserJwtPayload,
    req: Request,
  ): Promise<BaseUserWithPermissionGroups> {
    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    this.authService.ensureUserSrc(payload, UserSrc.INTERNAL);
    return this.authService.validateUser(payload);
  }
}

export default RbacInternalUserStrategy;
