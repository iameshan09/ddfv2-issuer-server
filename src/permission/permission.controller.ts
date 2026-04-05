import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PermissionService } from './services/permission.service';
import PermissionGuard from './guards/permission.guard';
import { RequiredPermissions } from './permission.decorator';
import { Permission } from './generated/permissions.enum';
import CreatePermissionGroupDto from './dto/create.dto';
import { PermissionGroupService } from './services/permission-group.service';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import UpdatePermissionGroupDto from './dto/update.dto';

@Controller('permission')
export class PermissionController {
  constructor(private readonly service: PermissionGroupService) {}

  @UseGuards(PermissionGuard)
  @RequiredPermissions(
    Permission.SYSTEM_PERMISSION,
    Permission.PERMISSION_GROUP_CREATE,
  )
  @Post('group')
  async create(@Body() body: CreatePermissionGroupDto) {
    return this.service.create(body);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(
    Permission.SYSTEM_PERMISSION,
    Permission.PERMISSION_GROUP_READ,
  )
  @Get('group')
  async getAll(@Query() query: BasicPaginationDto) {
    return this.service.getAll(query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(
    Permission.SYSTEM_PERMISSION,
    Permission.PERMISSION_GROUP_READ,
  )
  @Get('/group/all')
  async getAllWithoutPagination() {
    return this.service.getAllWithoutPagination();
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(
    Permission.SYSTEM_PERMISSION,
    Permission.PERMISSION_GROUP_READ,
  )
  @Get('/v2/group')
  async getAllV2() {
    return this.service.getAllV2();
  }

  @UseGuards(PermissionGuard)
  @Get('/group/features')
  async getFeaturesList(@Req() req: RbacUserAuthRequest) {
    return this.service.getFeaturesList(req);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(
    Permission.SYSTEM_PERMISSION,
    Permission.PERMISSION_GROUP_UPDATE,
  )
  @Patch('group/:id')
  async update(
    @Param() params: IdIncludedParamDto,
    @Body() body: UpdatePermissionGroupDto,
  ) {
    return this.service.update(params.id, body);
  }
}
