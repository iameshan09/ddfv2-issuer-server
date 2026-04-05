import { BadRequestException, Inject, Injectable, NotImplementedException, OnModuleInit } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, FilterQuery, Model, Types } from 'mongoose';
import {
  InternalUser,
  InternalUserDocument,
} from 'src/common/schemas/internal-user.schema';
import { PermissionHelper } from 'src/common/services/helpers/permission.helper';
import {
  InternalOnboardMailContext,
  InternalUserRegistrationCalldata,
} from './interfaces/register.interface';
import { InternalUserType } from 'src/common/enums/user-type.enum';
import { InternalUserHelper } from 'src/common/services/helpers/inernal-user.helper';
import { JwtUtilService } from 'src/common/services/jwt-util.service';
import { JwtAction } from 'src/common/enums/jwt.action.enum';
import CreateInternalUserDto from './dtos/create.dto';
import { ConfigService } from '@nestjs/config';
import { ActionTokenRequest } from 'src/common/interfaces/requests.interfaces';
import { PasswordDto } from 'src/common/dtos/password.dto';
import { hashPassword } from 'src/utils/bcrypt.utils';
import { InjectQueue } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';
import { Queue } from 'bull';
import { TMailerQueueJob } from 'src/common/types/queue.types';
import { MailSubjectEnum, MailTemplateEnum } from 'src/common/enums/mails.enum';
import BaseUserCredentialsDto from 'src/common/dtos/base-user-credentials.dto';
import { AuthService } from 'src/common/services/auth/auth.service';
import UserRolesDto from 'src/common/dtos/user-roles.dto';
import PermissionGroupHelper from 'src/common/services/helpers/permission-group-helper.service';
import {
  getInternalUserOnboardView,
  getInternalUserVerificationView,
} from 'src/utils/views.utils';
import expireIns from 'src/common/constants/expires-ins';
import mailSenders from 'src/common/constants/mail-senders';
import AccountDeactivateException from 'src/common/exceptions/http/base-user/base-useraccount-deactivate.exception';
import PasswordAlreadyAddedException from 'src/common/exceptions/http/base-user/base-user-password-already-added.exception';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import { createCaseInsensitiveExactMatchRegex } from 'src/utils/regex.utils';
import BaseUserSelfUpdateDto from 'src/common/dtos/base-user-self-update.dto';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { Signer, SignerDocument } from 'src/common/schemas/signer.schema';
import S3Service from 'src/common/services/s3.service';
import { generateRandomV4 } from 'src/utils/helper.utils';
import { getFileExtensionFromOriginalName } from 'src/utils/file.utils';
import { S3Bucket } from 'src/common/enums/s3_bucket.enum';
import SignerHelperService from 'src/common/services/helpers/signer-helper.service';
import KYCDataRequest from 'src/common/dtos/KycData.dto';
import KYCFiles from 'src/common/interfaces/kyc.interfaces';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';
import BaseUserKYCAlreadyDoneException from 'src/common/exceptions/http/base-user/base-user-kyc-already-done-exception';
import { CustomAnalysisType } from 'src/common/enums/custom-kyc-types.enum';
import { KYC_DOC_BACK_SUFFIX, KYC_DOC_FRONT_SUFFIX, TEXTRACTION_SUFFIX } from 'src/common/constants/suffixes';
import { KYCCachedData, KYCStatusResponse } from './interfaces/kyc.interfaces';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { DefaultKYCCacheTiming } from 'src/common/enums/kyc-caching-times';
import FaceRekognitionService from 'src/common/services/face-rekognition.service';
import KYCSessionRequest from 'src/common/dtos/kyc-session.dto';
import BaseUserKYCSessionTimeoutException from 'src/common/exceptions/http/base-user/base-user-kyc-session-timeout.exception';
import CommonDocumentAnalyseDto from 'src/common/dtos/document-anylyse.dto';
import DocumentAnalyzeFiles from 'src/common/interfaces/document-analyse-files';
import { AnalyzedDocResult } from 'src/common/types/textextraction.types';
import TextractionService from 'src/common/services/textextraction/textraction.service';

@Injectable()
export class InternalUserService implements OnModuleInit {
  private clientapplication: string | undefined;
  private serverapplication: string | undefined;
  constructor(
    private readonly permissionHelper: PermissionHelper,
    private readonly internalUserHelper: InternalUserHelper,
    private readonly jwtUtils: JwtUtilService,
    private readonly config: ConfigService,
    private readonly authService: AuthService,
    private readonly permissionGroupHelper: PermissionGroupHelper,
    private readonly s3Service: S3Service,
    private readonly signerHelper: SignerHelperService,
    private readonly faceRekognitionService: FaceRekognitionService,
    private readonly textractionService: TextractionService,
    @InjectQueue(SystemQueueEnum.MailerQ) private mailerQ: Queue,

    @InjectModel(InternalUser.name) private readonly model: Model<InternalUser>,
    @InjectModel(Signer.name) private readonly signerModel: Model<Signer>,

    @InjectConnection() private readonly connection: Connection,

    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache
  ) {
    this.clientapplication = config.get<string>('SYSTEM_CLIENT_APP');
    this.serverapplication = config.get<string>('SYSTEM_SERVER_APP');
  }
  async onModuleInit() {
    await this.createAdmin();
  }

  async createAdmin() {
    const isAdmin = await this.model.findOne({
      type: InternalUserType.Admin,
    });
    if (isAdmin) return;
    const permission = await this.permissionHelper.findDefaultPermission();
    const sampleData: InternalUserRegistrationCalldata = {
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'purnakanishka97@gmail.com',
      type: InternalUserType.Admin,
      permissionGroups: [permission._id],
    };
    await this.register(sampleData);
  }

  async create(dto: CreateInternalUserDto) {
    return await this.register(this.mapDtoToRegister(dto));
  }

  private mapDtoToRegister(
    dto: CreateInternalUserDto,
  ): InternalUserRegistrationCalldata {
    const { firstName, lastName, email, permissionGroups } = dto;
    return {
      firstName,
      lastName,
      email,
      permissionGroups: permissionGroups.map((id) => new Types.ObjectId(id)),
      type: InternalUserType.Regular,
    };
  }

  async verifyEmail({ auth }: ActionTokenRequest) {
    const user = await this.internalUserHelper.findByIdOrThrow(auth.sub);
    if (!user.isActive) {
      throw new AccountDeactivateException(
        'Your account has been deactivated. Please contact an administrator for assistance.',
      );
    }

    if (user?.passwordAdded?.isAdded) {
      throw new PasswordAlreadyAddedException(
        'You have already added a password. Please login to continue.',
      );
    }

    if (!user.emailVerification?.isEmailVerified) {
      user.emailVerification = {
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
      };
      await user.save();
    }

    const refreshToken = this.jwtUtils.encode({
      sub: user._id.toString(),
      action: JwtAction.PASSWORD_SETUP,
      expierdIn: '10m',
    });

    const onboardUrl = `${this.clientapplication}${getInternalUserOnboardView(refreshToken)}`;
    return onboardUrl;
  }

  private async queueVerificationEmail(user: InternalUserDocument) {
    const token = this.jwtUtils.encode({
      sub: user._id.toString(),
      action: JwtAction.EMAIL_VERIFICATION,
      expierdIn: expireIns.internalUserVerification,
    });
    const view = getInternalUserVerificationView(token);
    const context: InternalOnboardMailContext = {
      recipient: user.firstName + ' ' + user.lastName,
      from: mailSenders.default,
      href: `${this.serverapplication}${view}`,
    };
    const mail: TMailerQueueJob['data'] = {
      context,
      subject: MailSubjectEnum.INTERNAL_USER_ONBOARD,
      template: MailTemplateEnum.INTERNAL_USER_ONBOARD,
      to: user.email || '',
    };
    await this.mailerQ.add(mail);
  }

  private async register(data: InternalUserRegistrationCalldata) {
    await this.internalUserHelper.validateRegistration(
      data.email,
      InternalUserType.Regular,
    );
    await this.permissionGroupHelper.findMultipleByIdOrThrow(
      data.permissionGroups,
    );
    const user = await new this.model(data).save();
    await this.queueVerificationEmail(user);
    return true;
  }

  async setupAccount(dto: PasswordDto, { auth }: ActionTokenRequest) {
    const user = await this.internalUserHelper.findByIdOrThrow(auth.sub);
    if (!user.isActive) {
      throw new AccountDeactivateException(
        'Your account has been deactivated. Please contact an administrator for assistance.',
      );
    }
    if (user?.passwordAdded?.isAdded) {
      throw new PasswordAlreadyAddedException(
        'You have already added a password. Please login to continue.',
      );
    }
    const hashed = await hashPassword(dto.password);
    user.password = hashed;
    user.passwordAdded = {
      isAdded: true,
      lastPasswordResetAt: new Date(),
    };
    await user.save();
    return;
  }

  async getWithoutPagination() {
    return this.model.aggregate([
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
          type: 1,
          signer: 1,
          _id: 0,
        },
      },
    ]);
  }

  async get(q: BasicPaginationDto) {
    const { skip, limit } = q;
    const filter: FilterQuery<Omit<InternalUserDocument, 'password'>> = {};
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

  async signIn(body: BaseUserCredentialsDto) {
    return this.authService.internalUserSignIn(body);
  }

  async manageRoles(id: string, body: UserRolesDto) {
    const user = await this.internalUserHelper.findByIdOrThrow(id);
    const ids = await this.permissionGroupHelper.validateRoleGrant(
      body.roles,
      user.permissionGroups,
    );
    user.permissionGroups = ids;
    await user.save();
    return true;
  }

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
      const user = await this.internalUserHelper.findByIdOrThrow(req.user._id);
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

  private validateNicVerificationStatus(user: InternalUserDocument) {
    if (user.nicVerification.status === NicVerificationStatus.VERIFIED) {
      throw new BaseUserKYCAlreadyDoneException('KYC Already Completed')
    }
  }

  private validateKYCRegistration(user: InternalUserDocument, type: CustomAnalysisType, files: KYCFiles) {
    this.validateNicVerificationStatus(user);
    if (type === CustomAnalysisType.NIC) {
      if (!files.documentFront.length || !files.documentBack.length) {
        throw new BadRequestException('Missing Document Attachments')
      }
    } else {
      if (!files.documentFront.length) {
        throw new BadRequestException('Missing Document Attachments')
      }
    }
  }

  private async uploadKYCDocuments(
    userId: Types.ObjectId | string,
    files: KYCFiles | DocumentAnalyzeFiles
  ) {
    const keyPrefix = userId.toString();
    const frontKey = `${keyPrefix}${KYC_DOC_FRONT_SUFFIX}`;

    const tasks = [
      this.s3Service.uploadSingle(
        frontKey,
        files.documentFront[0].buffer,
        S3Bucket.PRIVATE
      ),
    ];

    let backKey: string | undefined;
    if ('documentBack' in files && files.documentBack?.[0]) {
      backKey = `${keyPrefix}${KYC_DOC_BACK_SUFFIX}`;
      tasks.push(
        this.s3Service.uploadSingle(
          backKey,
          files.documentBack[0].buffer,
          S3Bucket.PRIVATE
        )
      );
    }

    await Promise.all(tasks);

    return {
      frontKey,
      ...(backKey ? { backKey } : {}),
      keyPrefix,
    } as const;
  }

  async registerForKyc(
    { user: _user }: RbacUserAuthRequest,
    dto: KYCDataRequest,
    files: KYCFiles
  ) {
    try {
      const user = await this.internalUserHelper.findByIdOrThrow(_user._id);
      this.validateKYCRegistration(user, dto.documentType, files);
      const { frontKey, backKey, keyPrefix } = await this.uploadKYCDocuments(user._id, files);
      const cache: KYCCachedData = {
        ...dto,
        backKey,
        frontKey
      }
      await this.cacheManager.set(keyPrefix, cache, DefaultKYCCacheTiming.Register);
      return true;
    } catch (e) {
      throw e;
    }
  }

  async getKycSession({ user: _user }: RbacUserAuthRequest) {
    const user = await this.internalUserHelper.findByIdOrThrow(_user._id);
    this.validateNicVerificationStatus(user);
    return await this.faceRekognitionService.createSession();
  }

  private async getCacheKycSession(userId: Types.ObjectId | string) {
    const payload: KYCCachedData | undefined = await this.cacheManager.get(userId.toString());
    if (!payload) {
      throw new BaseUserKYCSessionTimeoutException('Document Analyse Timeout, Please Re Upload Documents')
    }
    return payload;
  }

  async kycVerification({ user: _user }: RbacUserAuthRequest, dto: KYCSessionRequest) {
    const user = await this.internalUserHelper.findByIdOrThrow(_user._id);
    this.validateNicVerificationStatus(user);
    const cache = await this.getCacheKycSession(user._id);
    const proof = await this.s3Service.getFileBuffer(cache.frontKey, S3Bucket.PRIVATE);

    const { confident, img } = await this.faceRekognitionService.processRekognition(
      dto.sessionId,
      proof
    )
    if (confident && img) {
      user.nicVerification = {
        docType: cache.documentType,
        status: NicVerificationStatus.VERIFIED,
        no: cache.no,
        name: cache.name,
        kycVerifiedImgKeys: {
          front: cache.frontKey,
          back: cache.backKey
        }
      }
      await user.save();
    }
    return confident;
  }

  private async processAnalyze(userId: Types.ObjectId | string, type: CustomAnalysisType, files: DocumentAnalyzeFiles): Promise<AnalyzedDocResult & { frontKey: string }> {
    try {
      let extraction: AnalyzedDocResult;
      if (!files.documentFront?.length) {
        throw new BadRequestException('Document attachment missing');
      }
      const key = `${userId.toString()}_${type}_${TEXTRACTION_SUFFIX}`
      await this.s3Service.uploadSingle(key, files.documentFront[0].buffer, S3Bucket.PRIVATE);
      extraction = await this.textractionService.check(type, key, S3Bucket.PRIVATE);
      return { ...extraction, frontKey: key };
    } catch (e) {
      throw e;
    }
  }

  async documentAnalyse({ user: _user }: RbacUserAuthRequest,
    dto: CommonDocumentAnalyseDto,
    files: DocumentAnalyzeFiles): Promise<{ data: KYCCachedData }> {
    const user = await this.internalUserHelper.findByIdOrThrow(_user._id);
    this.validateNicVerificationStatus(user);
    const analyseData = await this.processAnalyze(user._id, dto.documentType, files);
    const { frontKey, backKey, keyPrefix } = await this.uploadKYCDocuments(user._id, files);
    const cache: KYCCachedData = {
      ...dto,
      backKey,
      frontKey,
      no: analyseData.nic,
      name: analyseData.fullname
    }
    await this.cacheManager.set(keyPrefix, cache, DefaultKYCCacheTiming.Register);
    user.nicVerification.docType = dto.documentType;
    await user.save();

    return { data: { no: analyseData.nic, name: analyseData.fullname, documentType: dto.documentType, frontKey: analyseData.frontKey } }
  }

  async getKYCInformation(
    { user: _user }: RbacUserAuthRequest
  ): Promise<KYCStatusResponse> {
    const user = await this.internalUserHelper.findByIdOrThrow(_user._id);
    const { nicVerification } = user;

    let frontKey: string | undefined;
    let backKey: string | undefined;

    if (nicVerification.kycVerifiedImgKeys?.front) {
      frontKey = await this.s3Service.getSignedUrlFromKey(
        nicVerification.kycVerifiedImgKeys.front,
        S3Bucket.PRIVATE
      );
    }

    if (nicVerification.kycVerifiedImgKeys?.back) {
      backKey = await this.s3Service.getSignedUrlFromKey(
        nicVerification.kycVerifiedImgKeys.back,
        S3Bucket.PRIVATE
      );
    }

    return {
      status: nicVerification.status as NicVerificationStatus,
      documentType: nicVerification.docType as CustomAnalysisType,
      verifiedIdentity: nicVerification.no,
      verifiedName: nicVerification.name,
      frontKey,
      backKey,
    };
  }

}
