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
  UseGuards,
} from '@nestjs/common';
import { DocService } from './doc.service';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import PermissionGuard from 'src/permission/guards/permission.guard';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import { Permission } from 'src/permission/generated/permissions.enum';
import { ExecuteFlowInstanceDto } from './dto/execute-flow-instance.dto';
import { Response } from 'express';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import ModifyDocsCategoryDto from 'src/common/dtos/modify-docs-category.dto';
import InternalPermissionGuard from 'src/permission/guards/internal-permission.guard';
import ExecuteFlowInstanceMultipleDto, { ExecuteFlowInstanceExternalMultipleDto } from './dto/execute-flow-instance-on-multiple.dto';
import MultipleJobDto from './dto/multiple-job.dto';
import GetVaultItemsQueryDto from './dto/get-vault-items-query.dto';
import { EncryptedTokenGuardFactory } from 'src/common/guards/encrypted.token.guard';
import { DeprycatedRequest } from 'src/common/interfaces/requests.interfaces';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';
import { toObjectId } from 'src/utils/string.utils';

@Controller('doc')
export class DocController {
  constructor(private readonly docService: DocService) { }

  @Post('/test-notification')
  async sendTestNotification() {
    return this.docService.sendTestNotification();
  }

  @Get('/flow-step-id-popuplated/:id')
  async getFlowStepIdPopuplated(@Param() params: IdIncludedParamDto) {
    return this.docService.getFlowStepIdPopuplated(params.id);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_EXECUTE)
  @Patch('/:id/instance')
  async executeFlowInstance(
    @Req() req: RbacUserAuthRequest,
    @Param() params: IdIncludedParamDto,
    @Body() body: ExecuteFlowInstanceDto,
  ) {
    return this.docService.executeFlowInstance(req.user._id, params.id, body);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_EXECUTE)
  @Patch('/:id/instance/manual')
  async completeManually(
    @Req() req: RbacUserAuthRequest,
    @Param() params: IdIncludedParamDto,
  ) {
    return this.docService.completeManually(req, params.id);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get('/')
  async getDocs(
    @Req() req: RbacUserAuthRequest,
    @Query() query: BasicPaginationDto,
  ) {
    return this.docService.getDocs(req, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get(':id')
  async getDoc(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Res() res: Response,
  ) {
    const { payload, buffer } = await this.docService.getDoc(req, param.id);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
      payload: JSON.stringify(payload),
    });
    res.end(buffer);
  }

  // @Post('/:id/test-queue-endorsement-job')
  // async testQueueEndorsementJob(@Param() params: IdIncludedParamDto) {
  //   return this.docService.queueEndorsementJob(params.id, {
  //     walletIndex: 0,
  //   });
  // }

  // @Post('/:id/test-queue-endorsement-mails-and-notifications')
  // async testQueueEndorsementMailsAndNotifications(
  //   @Param() params: IdIncludedParamDto,
  // ) {
  //   return this.docService.testBuildAncQueueEndorsementMailsAndNotifications(
  //     params.id,
  //   );
  // }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_READ)
  @Get('/:id/view/from/copy')
  async viewFromCopy(
    @Param() params: IdIncludedParamDto,
    @Res() res: Response,
  ) {
    const buffer = await this.docService.viewFromCopy(params.id);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // Deprecated
  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Patch('category')
  async modifyDocsCategory(
    @Req() req: RbacUserAuthRequest,
    @Body() body: ModifyDocsCategoryDto,
  ) {
    return this.docService.modifyDocsCategory(req, body);
  }

  // Deprecated
  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get('/category/:id')
  async getDocsByCategory(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Query() query: GetVaultItemsQueryDto,
  ) {
    return this.docService.getDocsByCategory(req, query, param.id);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.DOC_READ)
  @Get('/vault/items')
  async getVaultItems(
    @Req() req: RbacUserAuthRequest,
    @Query() query: GetVaultItemsQueryDto,
  ) {
    return this.docService.getVaultItems(req, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_EXECUTE)
  @Patch('/instance/bulk')
  async executeFlowOnMultiple(
    @Req() req: RbacUserAuthRequest,
    @Body() body: ExecuteFlowInstanceMultipleDto,
  ) {
    return this.docService.executeFlowOnMultiple(req.user._id, body);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_EXECUTE)
  @Patch('/instance/manual/bulk')
  async completeManuallyOnMultiple(
    @Req() req: RbacUserAuthRequest,
    @Body() body: MultipleJobDto,
  ) {
    return this.docService.finalReviewMultiple(req, body);
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Patch('/:id/instance/external/:token')
  async executeFlowInstanceForExternal(
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>,
    @Param() params: IdIncludedParamDto,
    @Body() body: ExecuteFlowInstanceDto,
  ) {
    return this.docService.executeFlowInstance(toObjectId(req.auth.sub), params.id, body);
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Patch('/instance/bulk/external/:token')
  async executeFlowBulkForExternal(
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>,
    @Body() body: ExecuteFlowInstanceExternalMultipleDto,
  ) {
    return this.docService.excuteFlowOnMultipleExtWrapper(req, body);
  }
}
