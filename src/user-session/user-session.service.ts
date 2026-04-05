import { Injectable } from '@nestjs/common';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { UserSessionHelperService } from 'src/common/services/helpers/user-session-helper.service';
import { UpdateFcmTokenDto } from './dtos/fcm.dtos';
import { Types } from 'mongoose';
import ClientSession from 'src/common/interfaces/client-side-user-session.interface';
import { use } from 'passport';
import SignerHelperService from 'src/common/services/helpers/signer-helper.service';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';
import { ResourceNotBelongToUserException } from 'src/common/exceptions/http/common.exception';
import { SessionStatusEnum } from 'src/common/enums/sessions.enum';
import { toObjectId } from 'src/utils/string.utils';
import expireIns from 'src/common/constants/expires-ins';
import { StringValue } from 'ms';

@Injectable()
export class UserSessionService {
  constructor(
    private readonly sessionHelper: UserSessionHelperService,
    private readonly signerHelper: SignerHelperService,
  ) {}

  async updateFcmToken(
    { user }: RbacUserAuthRequest,
    dto: UpdateFcmTokenDto,
  ): Promise<{ updated: boolean }> {
    const session = await this.sessionHelper.getSessionOrNull({
      ownership: user._id,
      _id: new Types.ObjectId(dto.session),
    });
    const response: { updated: boolean } = { updated: false };
    if (!session) {
      return response;
    }
    await this.sessionHelper.updateSessionById(session._id, { fcm: dto.fcm });
    response.updated = true;
    return response;
  }

  async getSession({ user }: RbacUserAuthRequest): Promise<ClientSession> {
    const session = await this.sessionHelper.getValidSessionByIdOrThrow(
      toObjectId(user.sessionId),
      expireIns.interanalUserSession as StringValue,
    );

    let signerSignature: string | null = null;
    if (user.signer) {
      const signer = await this.signerHelper.findByIdOrThrow(
        new Types.ObjectId(user.signer),
      );
      signerSignature = signer.signature_src;
    }

    const client: ClientSession = {
      id: session._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      fcm: session.fcm,
      signer: signerSignature as string,
      kyc:
        user.nicVerification.status === NicVerificationStatus.VERIFIED
          ? true
          : false,
    };
    return client;
  }

  async invalidateSession({ user }: RbacUserAuthRequest) {
    const session = await this.sessionHelper.findByIdOrThrow(user.sessionId);
    if (!session.ownership.equals(user._id)) {
      throw new ResourceNotBelongToUserException(
        'Requested session not belong to the user',
      );
    }
    session.status = SessionStatusEnum.INVALID;
    return session.save();
  }
}
