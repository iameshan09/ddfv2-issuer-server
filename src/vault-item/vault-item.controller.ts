import {
  Controller,
  Get,
  UseGuards,
  Req,
  Query,
  Param,
  Res,
  Patch,
  Body,
} from '@nestjs/common';
import { VaultItemService } from './vault-item.service';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import InternalPermissionGuard from 'src/permission/guards/internal-permission.guard';
import { Permission } from 'src/permission/generated/permissions.enum';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import GetVaultItemsQueryDto from 'src/doc/dto/get-vault-items-query.dto';
import PermissionGuard from 'src/permission/guards/permission.guard';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import { Response } from 'express';
import ModifyDocsCategoryDto from 'src/common/dtos/modify-docs-category.dto';

@Controller('vault-item')
export class VaultItemController {
  constructor(private readonly vaultItemService: VaultItemService) {}

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get()
  async getVaultItems(
    @Req() req: RbacUserAuthRequest,
    @Query() query: GetVaultItemsQueryDto,
  ) {
    return this.vaultItemService.getVaultItems(req, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get(':id')
  async getDoc(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Res() res: Response,
  ) {
    const { payload, buffer } = await this.vaultItemService.getDoc(
      req,
      param.id,
    );
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
      payload: JSON.stringify(payload),
    });
    res.end(buffer);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get('/category/:id')
  async getDocsByCategory(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Query() query: GetVaultItemsQueryDto,
  ) {
    return this.vaultItemService.getDocsByCategory(req, query, param.id);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Patch('categorization')
  async modifyDocsCategory(
    @Req() req: RbacUserAuthRequest,
    @Body() body: ModifyDocsCategoryDto,
  ) {
    return this.vaultItemService.modifyDocsCategory(req, body);
  }
}
