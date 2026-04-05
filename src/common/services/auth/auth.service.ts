import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { InternalUserHelper } from '../helpers/inernal-user.helper';
import { ExternalUserHelper } from '../helpers/external-user.helper';
import { UserSessionHelperService } from '../helpers/user-session-helper.service';
import RbacUserJwtPayload from 'src/common/interfaces/rbac_user_jwt_payload.interface';
import { BaseUserWithPermissionGroups } from 'src/common/interfaces/base-user-schema.interfaces';
import UserSrc from 'src/common/enums/user_src.enum';
import { ExternalUserWithPermissionGroups } from 'src/common/interfaces/external-user-schema.interfaces';
import { InternalUserWithPermissionGroups } from 'src/common/interfaces/internal-user-schema.interfaces';
import AuthAccountNotActiveException from 'src/common/exceptions/http/auth/auth-account-not-active.exception';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import AuthInvalidSigninCredentialsException from 'src/common/exceptions/http/auth/auth-invalid-signin-credentials.exception';
import BaseUserCredentialsDto from 'src/common/dtos/base-user-credentials.dto';
import {
  AuthUser,
  SignInResponse,
} from 'src/common/interfaces/auth-module.interfaces';
import ClientSession from 'src/common/interfaces/client-side-user-session.interface';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';
import { InternalUserDocument } from 'src/common/schemas/internal-user.schema';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly internalUserHelper: InternalUserHelper,
    private readonly externalUserHelper: ExternalUserHelper,
    private readonly userSessionHelper: UserSessionHelperService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(payload: RbacUserJwtPayload): Promise<AuthUser> {
    const isExternal = payload.src === UserSrc.EXTERNAL;
    const userDocument = isExternal
      ? await this.externalUserHelper.findByIdOrThrow<ExternalUserWithPermissionGroups>(
          payload.id,
          ['permissionGroups'],
        )
      : await this.internalUserHelper.findByIdOrThrow<InternalUserWithPermissionGroups>(
          payload.id,
          ['permissionGroups'],
        );
    const userDoc =
      userDocument.toObject() as unknown as BaseUserWithPermissionGroups;
    return {
      ...userDoc,
      sessionId: payload.sessionId,
    };
  }

  private async validateAccountAndCredentials(
    user: InternalUserDocument,
    password: string,
  ) {
    if (!user.isActive) {
      throw new AuthAccountNotActiveException('Account is not active');
    }

    if (!user.password) {
      throw new InternalErrorException('user.password undefined');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AuthInvalidSigninCredentialsException('Invalid credentials');
    }
  }

  private async getSignInResponse(
    user: InternalUserDocument,
    credentials: BaseUserCredentialsDto,
    src: UserSrc,
  ): Promise<SignInResponse> {
    await this.validateAccountAndCredentials(user, credentials.password);
    const serverSession = await this.userSessionHelper.createNewSession(
      user._id,
    );
    const payload: RbacUserJwtPayload = {
      id: user._id.toString(),
      sessionId: serverSession._id.toString(),
      src,
    };
    const token = this.jwtService.sign(payload);
    const clientSession: ClientSession = {
      id: serverSession._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      kyc:
        user.nicVerification.status === NicVerificationStatus.VERIFIED
          ? true
          : false,
    };
    return { session: clientSession, token };
  }

  async internalUserSignIn(
    credentials: BaseUserCredentialsDto,
  ): Promise<SignInResponse> {
    const user = await this.internalUserHelper.findByEmailOrThrow(
      credentials.email,
    );

    return this.getSignInResponse(user, credentials, UserSrc.INTERNAL);
  }

  // async externalUserSignIn(
  //   credentials: BaseUserCredentialsDto,
  // ): Promise<SignInResponse> {
  //   const user = await this.externalUserHelper.findByEmailOrThrow(
  //     credentials.email,
  //   );

  //   return this.getSignInResponse(user, credentials, UserSrc.EXTERNAL);
  // }

  ensureUserSrc(payload: RbacUserJwtPayload, src: UserSrc) {
    if (payload.src !== src) {
      throw new UnauthorizedException('User is not an internal user');
    }
  }
}
