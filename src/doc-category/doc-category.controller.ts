import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DocCategoryService } from './doc-category.service';
import CreateDocCategoryDto from './dtos/create-doc-category.dto';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import { Permission } from 'src/permission/generated/permissions.enum';
import InternalPermissionGuard from 'src/permission/guards/internal-permission.guard';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';

@Controller('doc-category')
export class DocCategoryController {
  constructor(private readonly docCategoryService: DocCategoryService) {}

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Post()
  async create(
    @Req() req: RbacUserAuthRequest,
    @Body() body: CreateDocCategoryDto,
  ) {
    return this.docCategoryService.create(req, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Patch(':id')
  async update(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Body() body: CreateDocCategoryDto,
  ) {
    return this.docCategoryService.update(req, param.id, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get()
  async getAll(@Req() req: RbacUserAuthRequest) {
    return this.docCategoryService.getAll(req);
  }
}
