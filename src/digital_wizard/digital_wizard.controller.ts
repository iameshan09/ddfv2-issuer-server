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
import { DigitalWizardService } from './digital_wizard.service';
import { CreateDigitalWizardDto } from './dtos/create-digital-wizard.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { SingleFileValidationPipe } from 'src/common/pipes/single-file-validation.pipe';
import { WIZARD_PDF_MAX_SIZE } from 'src/common/constants/file-sizes';
import {
  DualIdsInParamDto,
  IdIncludedParamDto,
} from 'src/common/dtos/param.id.dto';
import { FillSlotDataForSingleIssueTypeDto } from './dtos/fill-slot-data-for-single-issue-type.dto';
import UpdateDocTemplateDto from './dtos/update-doc-template.dto';
import { Response } from 'express';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import { RequiredPermissions } from 'src/permission/permission.decorator';
import { Permission } from 'src/permission/generated/permissions.enum';
import PermissionGuard from 'src/permission/guards/permission.guard';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import InternalPermissionGuard from 'src/permission/guards/internal-permission.guard';
import CreateDigitalWizardFromTemplateDto from './dtos/create-digital-wizard-from-template.dto';
import FillSlotDataForMultipleIssueTypeDto from './dtos/fill-slot-data-for-multiple-issue-type.dto';
import GetOverviewDataParamsDto from './dtos/get-overview-data-params.dto';
import QueryGetNonFinalizedDocPreview from './dtos/non-finalized-doc-preview-query';
import CryptoService from 'src/common/services/crypto.service';
import { DeprycatedRequest } from 'src/common/interfaces/requests.interfaces';
import { EncryptedTokenGuardFactory } from 'src/common/guards/encrypted.token.guard';
import { ExternalUserHelper } from 'src/common/services/helpers/external-user.helper';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';
import { toObjectId } from 'src/utils/string.utils';

@Controller('digital-wizard')
export class DigitalWizardController {
  constructor(
    private readonly service: DigitalWizardService,
    private readonly crypto: CryptoService, //need to remove
    private readonly externalUserHelper: ExternalUserHelper
  ) { }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Post()
  async create(
    @Req() req: RbacUserAuthRequest,
    @Body() body: CreateDigitalWizardDto,
  ) {
    return this.service.create(req, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Post('from/template/:id')
  async createFromTemplate(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Body() body: CreateDigitalWizardFromTemplateDto,
  ) {
    return this.service.createFromTemplate(req, param.id, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Post('single-issue-type/slot-data/:id')
  async fillSlotDataForSingleIssueType(
    @Param() params: IdIncludedParamDto,
    @Body() body: FillSlotDataForSingleIssueTypeDto,
  ) {
    return this.service.fillSlotDataForSingleIssueType(params.id, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_READ)
  @Get(':id')
  async get(@Param() param: IdIncludedParamDto) {
    return this.service.get(param.id);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Patch('/doc-template/:id')
  async updateDocTemplate(
    @Param() param: IdIncludedParamDto,
    @Body() body: UpdateDocTemplateDto,
  ) {
    return this.service.updateDocTemplate(param.id, body);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Patch('/flow-ready/:id')
  async flowReady(@Param() param: IdIncludedParamDto) {
    return this.service.flowReady(param.id);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Post('doc-template/preview/:id')
  async previewDocTemplateForWizard(
    @Param() param: IdIncludedParamDto,
    @Body() body: UpdateDocTemplateDto,
    @Res() res: Response,
  ) {
    const buffer = await this.service.previewDocTemplateForWizard(
      param.id,
      body,
    );
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
    });
    res.end(buffer);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get('issue-mode/single/stage/3')
  async getIssueModeSingleThirdStage(
    @Query() query: BasicPaginationDto,
    @Req() req: RbacUserAuthRequest,
  ) {
    return this.service.getIssueModeSingleThirdStage(req, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get(':id/doc/:id2/non-finalized-doc-preview')
  async getNonFinalizedDocPreview(
    @Req() req: RbacUserAuthRequest,
    @Param() param: DualIdsInParamDto,
    @Query() query: QueryGetNonFinalizedDocPreview,
    @Res() res: Response,
  ) {
    const { payload, buffer } = await this.service.getNonFinalizedDocPreview(
      req.user._id,
      param.id,
      param.id2,
      query,
    );
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
      payload: JSON.stringify(payload),
    });
    res.end(buffer);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_READ)
  @Get('')
  async getAll(@Query() query: BasicPaginationDto) {
    return this.service.getAll(query);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Get('template/all')
  async getTemplates() {
    return this.service.getTemplates();
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Patch('template/upload/:id')
  @UseInterceptors(FileInterceptor('file'))
  async uploadTemplate(
    @Param() params: IdIncludedParamDto,
    @UploadedFile(
      new SingleFileValidationPipe('application/pdf', WIZARD_PDF_MAX_SIZE),
    )
    file: Express.Multer.File,
  ) {
    return this.service.uploadTemplate(params.id, file);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Get('doc-template/preview/configure/:id')
  async previewDocTemplateForConfigure(
    @Param() param: IdIncludedParamDto,
    @Res() res: Response,
  ) {
    const buffer = await this.service.previewDocTemplateForConfigure(param.id);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
    });
    res.end(buffer);
  }

  @UseGuards(InternalPermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_CREATE)
  @Post(':id/issue-type/bulk/slot-data')
  async fillSlotDataForMultipleIssueType(
    @Param() params: IdIncludedParamDto,
    @Body() body: FillSlotDataForMultipleIssueTypeDto,
  ) {
    return this.service.fillSlotDataForMultipleIssueType(params.id, body);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get(':id/stage/3/docs')
  async getDocsOfStageThreeWizard(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
    @Query() query: BasicPaginationDto,
  ) {
    return this.service.getDocsOfStageThreeWizard(req.user._id, param.id, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get('issue-type/bulk/stage/3')
  async getIssueModeBulkThirdStage(
    @Query() query: BasicPaginationDto,
    @Req() req: RbacUserAuthRequest,
  ) {
    return this.service.getIssueModeBulkThirdStage(req, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get(':id/flow-job/latest')
  async getWizardLatestExecFlowJob(
    @Req() req: RbacUserAuthRequest,
    @Param() param: IdIncludedParamDto,
  ) {
    return this.service.getWizardLatestExecFlowJob(req.user._id, param.id);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_READ)
  @Get(':id/issue-type/bulk/overview/:type')
  async getIssueTypeBulkOverview(
    @Param() params: GetOverviewDataParamsDto,
    @Query() query: BasicPaginationDto,
  ) {
    return this.service.getIssueTypeBulkOverview(params, query);
  }

  @UseGuards(PermissionGuard)
  @RequiredPermissions(Permission.WORKFLOW_PROCESS_READ)
  @Get(':id/issue-type/bulk/supported-steps')
  async getBulkSupportedSteps(
    @Req() req: RbacUserAuthRequest,
    @Param() params: IdIncludedParamDto,
  ) {
    return this.service.getBulkSupportedSteps(req.user._id, params.id);
  }

  @UseGuards(PermissionGuard)
  @Get(':id/reduction')
  async getReduction(@Param() params: IdIncludedParamDto) {
    return this.service.getReduction(params.id);
  }

  // @Get('/encryption/test')
  // async testEncryption() {
  //   const data: ExternalSigningEventTokenPayload = {
  //     extRef: '68b85ea5d2a7611ac3e9eebd',
  //     wizardId: '68b8e3a1f638756f0d50093c'
  //   }
  //   const encrypted = this.crypto.encrypt(JSON.stringify(data));
  //   return encrypted;
  // }


  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Get('/external/stage/3/docs/:token')
  async testEncryptionDecrypt(
    @Query() q: BasicPaginationDto,
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>) {
    return await this.service.getDocsOfStageThreeWizardExternal(req, q);
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Get('/external/doc/:id/draft/:token')
  async getNonFinalizedDocPreviewForExternal(
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>,
    @Param() param: IdIncludedParamDto,
    @Query() q: QueryGetNonFinalizedDocPreview,
    @Res() res: Response
  ) {
    console.log(req.auth.sub);
    const { payload, buffer } = await this.service.getNonFinalizedDocPreview(
      toObjectId(req.auth.sub),
      req.decrypted.wizardId,
      param.id,
      q,
      true
    )
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename=preview.pdf',
      'Content-Length': buffer?.length,
      payload: JSON.stringify(payload),
    });
    res.end(buffer);
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Get('/external/supported-steps/:token')
  async getSupportedSteps(
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>,
  ) {
    return this.service.getBulkSupportedSteps(toObjectId(req.auth.sub), req.decrypted.wizardId)
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Get('/external/flow-job/latest/:token')
  async getWizardLatestExceJobs(
    @Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>,
  ) {
    return this.service.getWizardLatestExecFlowJob(toObjectId(req.auth.sub), req.decrypted.wizardId)
  }

  @UseGuards(EncryptedTokenGuardFactory('token'))
  @Get('/reduction/external/:token')
  async getReductionForExternal(@Req() req: DeprycatedRequest<ExternalSigningEventTokenPayload>) {
    return this.service.getReduction(req.decrypted.wizardId);
  }
}
