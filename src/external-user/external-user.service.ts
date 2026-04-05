import { Injectable } from '@nestjs/common';
import { ExternalUserHelper } from 'src/common/services/helpers/external-user.helper';
import {
  ExternalOnboardMailContext,
  ExternalUserRegistrationCalldata,
} from './interfaces/register.interface';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import {
  ExternalUser,
  ExternalUserDocument,
} from 'src/common/schemas/external-user.schema';
import { Connection, FilterQuery, Model, Types } from 'mongoose';
import CreateExternalUserDto from './dtos/create.dto';
import BaseUserCredentialsDto from 'src/common/dtos/base-user-credentials.dto';
import { AuthService } from 'src/common/services/auth/auth.service';
import PermissionGroupHelper from 'src/common/services/helpers/permission-group-helper.service';
import { JwtUtilService } from 'src/common/services/jwt-util.service';
import { JwtAction } from 'src/common/enums/jwt.action.enum';
import expireIns from 'src/common/constants/expires-ins';
import {
  getExternalUserOnboardView,
  getExternalUserVerificationView,
} from 'src/utils/views.utils';
import { ConfigService } from '@nestjs/config';
import mailSenders from 'src/common/constants/mail-senders';
import { TMailerQueueJob } from 'src/common/types/queue.types';
import { MailSubjectEnum, MailTemplateEnum } from 'src/common/enums/mails.enum';
import { InjectQueue } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';
import { Queue } from 'bull';
import UserRolesDto from 'src/common/dtos/user-roles.dto';
import { ActionTokenRequest } from 'src/common/interfaces/requests.interfaces';
import AccountDeactivateException from 'src/common/exceptions/http/base-user/base-useraccount-deactivate.exception';
import PasswordAlreadyAddedException from 'src/common/exceptions/http/base-user/base-user-password-already-added.exception';
import { hashPassword } from 'src/utils/bcrypt.utils';
import { PasswordDto } from 'src/common/dtos/password.dto';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import { createCaseInsensitiveExactMatchRegex } from 'src/utils/regex.utils';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import BaseUserSelfUpdateDto from 'src/common/dtos/base-user-self-update.dto';
import { generateRandomV4 } from 'src/utils/helper.utils';
import { getFileExtensionFromOriginalName } from 'src/utils/file.utils';
import { S3Bucket } from 'src/common/enums/s3_bucket.enum';
import S3Service from 'src/common/services/s3.service';
import SignerHelperService from 'src/common/services/helpers/signer-helper.service';
import { Signer, SignerDocument } from 'src/common/schemas/signer.schema';
import { PublisherService } from 'src/common/services/publisher.service';
import { EventPatterns } from 'src/common/enums/event-patterns.enum';
import ExternalUserEnrollementFailedException from 'src/common/exceptions/http/external-user/external-user-enrollement-failed.exception';
import {
  IExternalUserAttachmentMessage,
  IExternalUserKYCUpdateEvent,
  IExternalUserSignatureUpdateEvent,
} from './interfaces/events.interface';
import { toObjectId } from 'src/utils/string.utils';

@Injectable()
export class ExternalUserService {
  private clientapplication: string | undefined;
  private serverapplication: string | undefined;
  constructor(
    private readonly config: ConfigService,
    private readonly externalUserHelper: ExternalUserHelper,
    private readonly permissionGroupHelper: PermissionGroupHelper,
    private readonly authService: AuthService,
    private readonly jwtUtils: JwtUtilService,
    private readonly s3Service: S3Service,
    private readonly signerHelper: SignerHelperService,
    private readonly publisherService: PublisherService,

    @InjectConnection() private readonly connection: Connection,
    @InjectModel(ExternalUser.name) private readonly model: Model<ExternalUser>,
    @InjectModel(Signer.name) private readonly signerModel: Model<Signer>,
    @InjectQueue(SystemQueueEnum.MailerQ) private mailerQ: Queue,
  ) {
    this.clientapplication = config.get<string>('SYSTEM_EXT_CLIENT_APP');
    this.serverapplication = config.get<string>('SYSTEM_SERVER_APP');
  }

  async getWithoutPagination() {
    return this.model.aggregate([
      {
        $match: {
          ext_ref: { $exists: true, $ne: null },
        },
      },
      {
        $project: {
          id: '$_id',
          firstName: 1,
          lastName: 1,
          email: 1,
          isActive: 1,
          emailVerification: 1,
          permissionGroups: 1,
          nicVerification: 1,
          createdAt: 1,
          updatedAt: 1,
          signer: 1,
          ext_ref: 1,
          _id: 0,
        },
      },
    ]);
  }

  async get(q: BasicPaginationDto) {
    const { skip, limit } = q;
    const filter: FilterQuery<Omit<ExternalUserDocument, 'password'>> = {};
    if (q.search) {
      const $regex = createCaseInsensitiveExactMatchRegex(q.search);
      filter.$or = [
        { firstName: { $regex } },
        { lastName: { $regex } },
        { email: { $regex } },
      ];
    }
    const query = this.model
      .find(filter)
      .sort({ createdAt: -1 })
      .select('-password');
    if (skip) query.skip(skip);
    if (limit) query.limit(limit);
    const [total, data] = await Promise.all([
      this.model.countDocuments(filter),
      query.exec(),
    ]);
    return {
      data,
      total,
    };
  }

  async create(dto: CreateExternalUserDto) {
    const response: boolean = await this.publisherService.callRpc<boolean>(
      EventPatterns.USER_ENROLEMENT,
      { email: dto.email },
    );
    if (!response) {
      throw new ExternalUserEnrollementFailedException(
        'Failed to enroll user in external system',
      );
    }
    return await this.register(this.mapDtoToRegister(dto));
  }

  private async queueVerificationEmail(user: ExternalUserDocument) {
    const token = this.jwtUtils.encode({
      sub: user._id.toString(),
      action: JwtAction.EMAIL_VERIFICATION,
      expierdIn: expireIns.externalUserVerification,
    });
    const view = getExternalUserVerificationView(token);
    const context: ExternalOnboardMailContext = {
      recipient: user.firstName + ' ' + user.lastName,
      from: mailSenders.default,
      href: `${this.serverapplication}${view}`,
    };
    const mail: TMailerQueueJob['data'] = {
      context,
      subject: MailSubjectEnum.EXTERNAL_USER_ONBOARD,
      template: MailTemplateEnum.EXTERNAL_USER_ONBOARD,
      to: user.email || '',
    };
    await this.mailerQ.add(mail);
  }

  private async register(data: ExternalUserRegistrationCalldata) {
    await this.externalUserHelper.validateRegistration(data.email);
    await new this.model({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
    }).save();
    return true;
  }

  private mapDtoToRegister(
    dto: CreateExternalUserDto,
  ): ExternalUserRegistrationCalldata {
    const { firstName, lastName, email } = dto;
    return {
      firstName,
      lastName,
      email,
    };
  }

  // async signIn(body: BaseUserCredentialsDto) {
  //   return this.authService.externalUserSignIn(body);
  // }

  // async manageRoles(id: string, body: UserRolesDto) {
  //   const user = await this.externalUserHelper.findByIdOrThrow(id);
  //   const ids = await this.permissionGroupHelper.validateRoleGrant(
  //     body.roles,
  //     user.permissionGroups,
  //   );
  //   user.permissionGroups = ids;
  //   await user.save();
  //   return true;
  // }

  // async verifyEmail({ auth }: ActionTokenRequest) {
  //   const user = await this.externalUserHelper.findByIdOrThrow(auth.sub);

  //   if (!user.isActive) {
  //     throw new AccountDeactivateException(
  //       'Your account has been deactivated. Please contact an administrator for assistance.',
  //     );
  //   }

  //   if (user?.passwordAdded?.isAdded) {
  //     throw new PasswordAlreadyAddedException(
  //       'You have already added a password. Please login to continue.',
  //     );
  //   }

  //   if (!user.emailVerification?.isEmailVerified) {
  //     user.emailVerification = {
  //       isEmailVerified: true,
  //       emailVerifiedAt: new Date(),
  //     };
  //     await user.save();
  //   }

  //   const refreshToken = this.jwtUtils.encode({
  //     sub: user._id.toString(),
  //     action: JwtAction.PASSWORD_SETUP,
  //     expierdIn: '10m',
  //   });

  //   const onboardUrl = `${this.clientapplication}${getExternalUserOnboardView(refreshToken)}`;
  //   return onboardUrl;
  // }

  // async setupAccount(dto: PasswordDto, { auth }: ActionTokenRequest) {
  //   const user = await this.externalUserHelper.findByIdOrThrow(auth.sub);
  //   if (!user.isActive) {
  //     throw new AccountDeactivateException(
  //       'Your account has been deactivated. Please contact an administrator for assistance.',
  //     );
  //   }
  //   if (user?.passwordAdded?.isAdded) {
  //     throw new PasswordAlreadyAddedException(
  //       'You have already added a password. Please login to continue.',
  //     );
  //   }
  //   const hashed = await hashPassword(dto.password);
  //   user.password = hashed;
  //   user.passwordAdded = {
  //     isAdded: true,
  //     lastPasswordResetAt: new Date(),
  //   };
  //   await user.save();
  //   return;
  // }

  async selfUpdate(
    req: RbacUserAuthRequest,
    body: BaseUserSelfUpdateDto,
    file?: Express.Multer.File,
  ) {
    let signature_src: string | undefined;
    if (file) {
      const fileKey = `${req.user._id}_signature_${generateRandomV4()}.${getFileExtensionFromOriginalName(file.originalname)}`;
      signature_src = await this.s3Service.getSingleFileUrlAsync(
        file.buffer,
        S3Bucket.PUBLIC,
        fileKey,
      );
    }
    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      const user = await this.externalUserHelper.findByIdOrThrow(req.user._id);
      user.firstName = body.firstName;
      user.lastName = body.lastName;
      if (signature_src) {
        let signer: SignerDocument | undefined;
        if (user.signer) {
          signer = await this.signerHelper.findByIdOrThrow(user.signer);
          signer.signature_src = signature_src;
        } else {
          signer = new this.signerModel({
            signature_src,
          });
        }
        await signer.save({ session });
        user.signer = signer._id;
      }
      await user.save({ session });
      await session.commitTransaction();
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      await session.endSession();
    }
    return true;
  }

  async updateEmailVerifiedStatus(email: string) {
    const user = await this.externalUserHelper.findByEmailOrThrow(email);
    user.emailVerification = {
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    };
    await user.save();
    return true;
  }

  async updateExternalUserAttachment({
    attachmentId,
    externalUserEmail,
  }: IExternalUserAttachmentMessage) {
    const user =
      await this.externalUserHelper.findByEmailOrNull(externalUserEmail);
    if (!user) return;
    user.ext_ref = toObjectId(attachmentId);
    await user.save();
    return;
  }

  async updateExternalUserSignature({
    url,
    externalUserId,
  }: IExternalUserSignatureUpdateEvent) {
    const user =
      await this.externalUserHelper.findByExternalRefIdOrNull(externalUserId);
    if (!user) return;
    let signer: SignerDocument | undefined;
    if (user.signer) {
      signer = await this.signerHelper.findByIdOrThrow(user.signer);
      signer.signature_src = url;
    } else {
      signer = new this.signerModel({
        signature_src: url,
      });
    }
    await signer.save();
    user.signer = signer._id;
    await user.save();
    return;
  }

  async updateKycStatus({
    externalUserId,
    kycStatus,
  }: IExternalUserKYCUpdateEvent) {
    const user =
      await this.externalUserHelper.findByExternalRefIdOrNull(externalUserId);
    if (!user) return;
    user.nicVerification = {
      status: kycStatus,
    };
    await user.save();
    return true;
  }
}
