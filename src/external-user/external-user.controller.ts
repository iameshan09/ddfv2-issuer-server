import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ExternalUserService } from './external-user.service';
import CreateExternalUserDto from './dtos/create.dto';
import BaseUserCredentialsDto from 'src/common/dtos/base-user-credentials.dto';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import { Permission } from 'src/permission/generated/permissions.enum';
import PermissionGuard from 'src/permission/guards/permission.guard';
import UserRolesDto from 'src/common/dtos/user-roles.dto';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import { ActionVerifiedGuardFactory } from 'src/common/guards/action.verified.guard';
import { JwtAction } from 'src/common/enums/jwt.action.enum';
import { ActionTokenRequest } from 'src/common/interfaces/requests.interfaces';
import { Response } from 'express';
import { PasswordDto } from 'src/common/dtos/password.dto';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import BaseUserSelfUpdateDto from 'src/common/dtos/base-user-self-update.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { SingleFileValidationPipe } from 'src/common/pipes/single-file-validation.pipe';
import { USER_SIGNATURE_MAX_SIZE } from 'src/common/constants/file-sizes';

@Controller('external-user')
export class ExternalUserController {
  constructor(private readonly service: ExternalUserService) {}

  @Get('without-pagination')
  async getWithoutPagination() {
    return await this.service.getWithoutPagination();
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.EXTERNAL_USER_READ)
  @Get()
  async get(@Query() query: BasicPaginationDto) {
    return this.service.get(query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.EXTERNAL_USER_CREATE)
  @Post()
  async create(@Body() body: CreateExternalUserDto) {
    return await this.service.create(body);
  }

  // @Post('sign-in')
  // async signIn(@Body() body: BaseUserCredentialsDto) {
  //   return this.service.signIn(body);
  // }

  // @UseGuards(PermissionGuard)
  // @RequiredPermissions(Permission.EXTERNAL_USER_UPDATE)
  // @Patch('/:id/roles')
  // async manageRoles(
  //   @Body() body: UserRolesDto,
  //   @Param() params: IdIncludedParamDto,
  // ) {
  //   return this.service.manageRoles(params.id, body);
  // }

  // @UseGuards(ActionVerifiedGuardFactory(JwtAction.EMAIL_VERIFICATION, 'token'))
  // @Get('email/verification/:token')
  // async emailVerification(
  //   @Req() req: ActionTokenRequest,
  //   @Res() res: Response,
  // ) {
  //   const redirection = await this.service.verifyEmail(req);
  //   res.redirect(redirection);
  // }

  // @UseGuards(ActionVerifiedGuardFactory(JwtAction.PASSWORD_SETUP))
  // @Patch('setup/account')
  // async setupAccount(
  //   @Body() body: PasswordDto,
  //   @Req() req: ActionTokenRequest,
  // ) {
  //   return this.service.setupAccount(body, req);
  // }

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
}
