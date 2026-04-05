import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserSessionService } from './user-session.service';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import PermissionGuard from 'src/permission/guards/permission.guard';
import { UpdateFcmTokenDto } from './dtos/fcm.dtos';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';

@Controller('user-session')
export class UserSessionController {
  constructor(private readonly service: UserSessionService) {}

  @Patch('fcm')
  @UseGuards(PermissionGuard)
  async updateFcmToken(
    @Req() req: RbacUserAuthRequest,
    @Body() body: UpdateFcmTokenDto,
  ) {
    return await this.service.updateFcmToken(req, body);
  }

  @Get()
  @UseGuards(PermissionGuard)
  async getSession(@Req() req: RbacUserAuthRequest) {
    return this.service.getSession(req);
  }

  @Patch('invalidate')
  @UseGuards(PermissionGuard)
  async invalidateSession(@Req() req: RbacUserAuthRequest) {
    return this.service.invalidateSession(req);
  }
}
