import {
  Body,
  Controller,
  Post,
  Get,
  Req,
  UseGuards,
  Patch,
  Res,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common';
import { InternalUserService } from './internal-user.service';
import CreateInternalUserDto from './dtos/create.dto';
import { ActionTokenRequest } from 'src/common/interfaces/requests.interfaces';
import { ActionVerifiedGuardFactory } from 'src/common/guards/action.verified.guard';
import { JwtAction } from 'src/common/enums/jwt.action.enum';
import { PasswordDto } from 'src/common/dtos/password.dto';
import { Response } from 'express';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import BaseUserCredentialsDto from 'src/common/dtos/base-user-credentials.dto';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import { Permission } from 'src/permission/generated/permissions.enum';
import PermissionGuard from 'src/permission/guards/permission.guard';
import UserRolesDto from 'src/common/dtos/user-roles.dto';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import BaseUserSelfUpdateDto from 'src/common/dtos/base-user-self-update.dto';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { SingleFileValidationPipe } from 'src/common/pipes/single-file-validation.pipe';
import {
  IDENTITY_DOC_FILE_MAX_SIZE,
  USER_SIGNATURE_MAX_SIZE,
} from 'src/common/constants/file-sizes';
import KYCDataRequest from 'src/common/dtos/KycData.dto';
import KYCFiles from 'src/common/interfaces/kyc.interfaces';
import KYCSessionRequest from 'src/common/dtos/kyc-session.dto';
import CommonDocumentAnalyseDto from 'src/common/dtos/document-anylyse.dto';
import DocumentAnalyzeFiles from 'src/common/interfaces/document-analyse-files';

@Controller('internal-user')
export class InternalUserController {
  constructor(private readonly service: InternalUserService) {}

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.INTERNAL_USER_CREATE)
  @Post()
  async create(@Body() body: CreateInternalUserDto) {
    return this.service.create(body);
  }

  @Get('without-pagination')
  async getWithoutPagination() {
    return this.service.getWithoutPagination();
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.INTERNAL_USER_READ)
  @Get()
  async get(@Query() query: BasicPaginationDto) {
    return this.service.get(query);
  }

  @UseGuards(ActionVerifiedGuardFactory(JwtAction.EMAIL_VERIFICATION, 'token'))
  @Get('email/verification/:token')
  async emailVerification(
    @Req() req: ActionTokenRequest,
    @Res() res: Response,
  ) {
    const redirection = await this.service.verifyEmail(req);
    res.redirect(redirection);
  }

  @UseGuards(ActionVerifiedGuardFactory(JwtAction.PASSWORD_SETUP))
  @Patch('setup/account')
  async setupAccount(
    @Body() body: PasswordDto,
    @Req() req: ActionTokenRequest,
  ) {
    return this.service.setupAccount(body, req);
  }

  @Post('sign-in')
  async signIn(@Body() body: BaseUserCredentialsDto) {
    return this.service.signIn(body);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.INTERNAL_USER_UPDATE)
  @Patch('/:id/roles')
  async manageRoles(
    @Body() body: UserRolesDto,
    @Param() params: IdIncludedParamDto,
  ) {
    return this.service.manageRoles(params.id, body);
  }

  @UseGuards(PermissionGuard)
  @UseInterceptors(FileInterceptor('file'))
  @Patch('self')
  async selfUpdate(
    @Req() req: RbacUserAuthRequest,
    @Body() body: BaseUserSelfUpdateDto,
    @UploadedFile(
      new SingleFileValidationPipe(
        /image\/(jpeg|png)/,
        USER_SIGNATURE_MAX_SIZE,
        false,
      ),
    )
    file?: Express.Multer.File,
  ) {
    return this.service.selfUpdate(req, body, file);
  }

  @UseGuards(PermissionGuard)
  @Patch('kyc/register')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'documentFront', maxCount: 1 },
        { name: 'documentBack', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: IDENTITY_DOC_FILE_MAX_SIZE,
        },
      },
    ),
  )
  async registerForNICKyc(
    @Req() req: RbacUserAuthRequest,
    @Body() body: KYCDataRequest,
    @UploadedFiles()
    files: KYCFiles,
  ) {
    return await this.service.registerForKyc(req, body, files);
  }

  @UseGuards(PermissionGuard)
  @Get('kyc/session')
  async getKycSession(@Req() req: RbacUserAuthRequest) {
    return await this.service.getKycSession(req);
  }

  @UseGuards(PermissionGuard)
  @Post('kyc/verification')
  async kycVerification(
    @Req() req: RbacUserAuthRequest,
    @Body() body: KYCSessionRequest,
  ) {
    return await this.service.kycVerification(req, body);
  }

  @UseGuards(PermissionGuard)
  @Post('document/analyse')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'documentFront', maxCount: 1 }], {
      limits: {
        fileSize: IDENTITY_DOC_FILE_MAX_SIZE,
      },
    }),
  )
  async documentAnalyse(
    @Req() req: RbacUserAuthRequest,
    @Body() body: CommonDocumentAnalyseDto,
    @UploadedFiles() files: DocumentAnalyzeFiles,
  ) {
    return await this.service.documentAnalyse(req, body, files);
  }

  @UseGuards(PermissionGuard)
  @Get('kyc')
  async getKYCInformation(@Req() req: RbacUserAuthRequest) {
    return await this.service.getKYCInformation(req);
  }
}
