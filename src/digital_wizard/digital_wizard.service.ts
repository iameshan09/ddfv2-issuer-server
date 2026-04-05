import { Injectable } from '@nestjs/common';
import { CreateDigitalWizardDto } from './dtos/create-digital-wizard.dto';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import {
  DigitalWizard,
  DigitalWizardDocument,
} from 'src/common/schemas/digital_wizard.schema';
import { Connection, Model, PipelineStage, Types } from 'mongoose';
import { DigitalWizardFlowStepInvalidPrerequisitesFoundException } from 'src/common/exceptions/http/digital-wizard/wizard-flow-step-invalid-prerequisites-found.exception';
import { WizardOwnershipSlotsNotCompatibleWithFlowStepsException } from 'src/common/exceptions/http/digital-wizard/wizard-ownership-slots-not-compatible-with-flow-steps.exception';
import { FillSlotDataForSingleIssueTypeDto } from './dtos/fill-slot-data-for-single-issue-type.dto';
import { DigitalWizardHelperService } from 'src/common/services/helpers/digital-wizard-helper.service';
import FillableSlotDto from './dtos/fillable-slot.dto';
import OwnershipConfiguration from 'src/common/schemas/digital_wizard_ownership_configuration.schema';
import { isEqual } from 'lodash';
import WizardOwnershipSlotsNotCompatibleWithFilledOwnSlotsException from 'src/common/exceptions/http/digital-wizard/wizard-ownership-slots-not-compatible-with-filled-own-slots.exception';
import DigitalWizardFlowStep from 'src/common/schemas/digital_wizard_flow_step.schema';
import { WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException } from 'src/common/exceptions/http/digital-wizard/wizard-flow-step-slots-not-compatible-with-filled-slots.exception';
import userSrcToRefMap from 'src/common/maps/user-src-to-ref.map';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';
import { PdfToImageService } from 'src/common/services/pdf-to-img.service';
import S3Service from 'src/common/services/s3.service';
import { v4 as uuid } from 'uuid';
import { S3Bucket } from 'src/common/enums/s3_bucket.enum';
import { DigitalWizardDocTemplatePage } from 'src/common/schemas/digital_wizard_doc_template_page.schema';
import { DocOwner } from 'src/common/schemas/doc-owner.schema';
import { DocFlowStep } from 'src/common/schemas/doc_flow_step.schema';
import DigitalWizardDocTemplate from 'src/common/schemas/digital_wizard_doc_template.schema';
import { Doc, DocDocument, PopulatedDoc } from 'src/common/schemas/doc.schema';
import DigitalWizardFlow from 'src/common/schemas/digital_wizard_flow.schema';
import FillSlotDataFlowDto from './dtos/fill-slot-data-flow.dto';
import WizardFlowFinalReviewerRequiredException from 'src/common/exceptions/http/digital-wizard/wizard-flow-final-reviewer-required.exception';
import DocFlow from 'src/common/schemas/doc_flow.schema';
import UpdateDocTemplateDto from './dtos/update-doc-template.dto';
import { WizardProvidedTemplateDataNotCompatibleWithFlowStepsException } from 'src/common/exceptions/http/digital-wizard/wizard-provided-template-data-not-compatible-with-flow-steps.exception';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import { WizardProvidedTemplateDataNotCompatibleWithTemplateException } from 'src/common/exceptions/http/digital-wizard/wizard-provided-template-data-not-compatible-with-template.exception';
import { InternalUserHelper } from 'src/common/services/helpers/inernal-user.helper';
import { ExternalUserHelper } from 'src/common/services/helpers/external-user.helper';
import DummySignerHelperService from 'src/common/services/helpers/dummy-signer-helper.service';
import {
  InternalUser,
  InternalUserDocument,
} from 'src/common/schemas/internal-user.schema';
import { DummySigner } from 'src/common/schemas/dummy_signer.schema';
import {
  ExternalUser,
  ExternalUserDocument,
} from 'src/common/schemas/external-user.schema';
import DocFlowStepStatus from 'src/common/enums/doc-flow-step-status.enum';
import {
  CustomPdfBuilderService,
  PdfBuilderOptionPage,
  PdfBuilderOptions,
  PdfBuilderOptionsV2,
} from 'src/common/services/custom-pdf-builder.service';
import CustomFetchService from 'src/common/services/custom-fetch.service';
import { readFileSync } from 'fs';
import { join } from 'path';
import DocHelperService from 'src/common/services/helpers/doc-helper.service';
import { TMailerQueueJob } from 'src/common/types/queue.types';
import { TNotificationQueueJob } from 'src/common/interfaces/notification-queue.interfaces';
import { WizardFlowStartedMailContext } from 'src/common/interfaces/mail-contexts.interface';
import { getExternalUserJobsView, getJobView, getTaskView } from 'src/utils/views.utils';
import { InjectQueue } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';
import { Queue } from 'bull';
import { MailSubjectEnum, MailTemplateEnum } from 'src/common/enums/mails.enum';
import {
  FcmNotificationBody,
  NotificationBody,
} from 'src/common/interfaces/notification.interfaces';
import NotificationQueueJobDataType from 'src/common/enums/notification-queue-job-data-type.enum';
import { UserSession } from 'src/common/schemas/user-session.schema';
import { UserSessionHelperService } from 'src/common/services/helpers/user-session-helper.service';
import expireIns from 'src/common/constants/expires-ins';
import { StringValue } from 'ms';
import UserSrc from 'src/common/enums/user_src.enum';
import WizardDummySignCannotBePrerequisiteException from 'src/common/exceptions/http/digital-wizard/wizard-dummy-sign-cannot-be-prerequisite.exception';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import CustomWizardVariantFirst from './interfaces/custom-wizard-variant-first';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import GetDocForSingleIssueTypeResponse, {
  DocumentTimelineItem,
  IDocNavignation,
  UserSpecificActions,
} from './interfaces/get-doc-for-single-issue-type-response';
import SignerHelperService from 'src/common/services/helpers/signer-helper.service';
import { BaseUserDocument } from 'src/common/schemas/common/base_user.schema';
import { SignerDocument } from 'src/common/schemas/signer.schema';
import { toObjectId } from 'src/utils/string.utils';
import WizardUserNotInStepsOrFinalReviewerException from 'src/common/exceptions/http/digital-wizard/wizard-user-not-in-steps-or-final-reviewer.exception';
import { SignPopulatedInternalUserDocument } from 'src/common/types/internal-user-helper.types';
import DConfigType from 'src/common/enums/d-config-type.enum';
import HederaService from 'src/common/services/hedera.service';
import {
  BASE_USER_FIELD_SELECTION_V2,
  BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
} from 'src/common/constants/field-selection.constants';
import EnvVariableService from 'src/common/services/env-variable.service';
import CreateDigitalWizardFromTemplateDto from './dtos/create-digital-wizard-from-template.dto';
import { MongoPlainJsObject } from 'src/common/types/mongoose.types';
import FillSlotDataForMultipleIssueTypeDto, {
  FilledOwnershipGroup,
} from './dtos/fill-slot-data-for-multiple-issue-type.dto';
import DistinctDocData from './interfaces/prepared-doc-data';
import CommonHelperService from 'src/common/services/helpers/common-helper.service';
import { OrganizationHelper } from 'src/common/services/helpers/organization.helper';
import WizardDuplicateOwnershipGroupException from 'src/common/exceptions/http/digital-wizard/wizard-duplicate-ownership-group.exception';
import {
  CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
  CUSTOM_COLLECTION_NAME_EXTERNAL_USER,
  CUSTOM_COLLECTION_NAME_INTERNAL_USER,
} from 'src/common/constants/custom_collection_names.constants';
import IssueTypeBulkWizardListItem from './interfaces/issue-type-bulk-wizard-list-item';
import StageThreeWizardDocListItem from './interfaces/stage-three-wizard-doc';
import DocStatus from 'src/common/enums/doc_status.enum';
import { uniqueBy } from 'src/utils/custom-array.utils';
import { ExpandedFlowStepWithDocId } from 'src/common/types/digital-wizard-helper.types';
import doc from 'pdfkit';
import { RecordQueueJobService } from 'src/common/services/record-queue-job.service';
import GetOverviewDataParamsDto from './dtos/get-overview-data-params.dto';
import OverviewDataType from './enums/overview-data-type.enum';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';
import finalReviewerStep from 'src/common/constants/final-reviewer-step.constants';
import QueryGetNonFinalizedDocPreview from './dtos/non-finalized-doc-preview-query';
import NavEnum from 'src/common/enums/nav.enum';
import { pickProperties } from 'src/utils/object.utils';
import IMinimalFlowStep from './interfaces/minimal-flow-step.interface';
import is from 'zod/v4/locales/is.cjs';
import { DeprycatedRequest } from 'src/common/interfaces/requests.interfaces';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';
import CryptoService from 'src/common/services/crypto.service';

@Injectable()
export class DigitalWizardService {
  private internalClientAppBaseUrl: string;
  private externalClientAppBaseUrl: string;

  constructor(
    @InjectModel(DigitalWizard.name)
    private readonly model: Model<DigitalWizard>,

    @InjectModel(Doc.name)
    private readonly docModel: Model<Doc>,

    @InjectModel(UserSession.name)
    private readonly userSessionModel: Model<UserSession>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly helperService: DigitalWizardHelperService,
    private readonly internalUserHelper: InternalUserHelper,
    private readonly externalUserHelper: ExternalUserHelper,
    private readonly dummySignerHelper: DummySignerHelperService,
    private readonly docHelperService: DocHelperService,
    private readonly userSessionHelperService: UserSessionHelperService,
    private readonly commonHelperService: CommonHelperService,
    private readonly orgHelperService: OrganizationHelper,

    private readonly pdfToImageService: PdfToImageService,
    private readonly s3Service: S3Service,
    private readonly customFetchService: CustomFetchService,
    private readonly pdfBuilderService: CustomPdfBuilderService,
    private readonly env: EnvVariableService,
    private readonly hederaService: HederaService,
    private readonly recordQueueJobService: RecordQueueJobService,
    private readonly cryptoService: CryptoService,

    @InjectQueue(SystemQueueEnum.MailerQ) private mailerQ: Queue,
    @InjectQueue(SystemQueueEnum.NotificationQ) private notificationQ: Queue,
  ) {
    this.internalClientAppBaseUrl = this.env.getInternalClientAppBaseUrl();
    this.externalClientAppBaseUrl = this.env.getExternalClientAppBaseUrl();
  }

  private readonly signaturePlaceholderPath = join(
    __dirname,
    '..',
    '..',
    'assets',
    'images',
    'default-signature-placeholder.png',
  );

  private deepValidation(
    body: CreateDigitalWizardDto,
  ): DigitalWizardFlowStep[] {
    const steps = body.flow.steps;
    const forceSequenceEnabled = body.flow.force_sequence;

    for (const step of steps) {
      if (step.prerequisite_steps) {
        for (const prerequisiteStep of step.prerequisite_steps) {
          const founded = steps.find((s) => s.id === prerequisiteStep);
          if (!founded) {
            throw new DigitalWizardFlowStepInvalidPrerequisitesFoundException(
              `digital wizard flow step ${step.id} has invalid prerequisite steps`,
            );
          }
          if (founded.type === DigitalWizardFlowStepType.DUMMY_SIGNER) {
            throw new WizardDummySignCannotBePrerequisiteException(
              `dummy sign cannot be a prerequisite of ${step.id}`,
            );
          }
        }
      }
    }

    const stepsAsOwners = steps.filter((step) => step.is_owner);
    const { slots } = body.ownership_configuration;
    if (stepsAsOwners.length > slots.length) {
      throw new WizardOwnershipSlotsNotCompatibleWithFlowStepsException(
        `wizard has more steps as owners than ownership slots`,
      );
    }
    const usedSlotIds = new Set<string>();
    for (const step of stepsAsOwners) {
      const compatibleSlot = slots.find(
        (slot) => slot.src === step.src && !usedSlotIds.has(slot.id),
      );
      if (!compatibleSlot) {
        throw new WizardOwnershipSlotsNotCompatibleWithFlowStepsException(
          `wizard has a step as owner that is not compatible with any ownership slot`,
        );
      }
      usedSlotIds.add(compatibleSlot.id);
    }

    return this.helperService.attachSequenceToFlowSteps(body.flow);
  }

  private async getTopicIdForWizardInit(): Promise<string | undefined> {
    const { dConfig } = await this.orgHelperService.findFirstOrThrow();
    let topicId: string | undefined;
    if (dConfig.type === DConfigType.CONSENSUS) {
      topicId = await this.hederaService.createTopic();
    }
    return topicId;
  }

  async create(req: RbacUserAuthRequest, body: CreateDigitalWizardDto) {
    const sortedSteps = this.deepValidation(body);
    const topicId = await this.getTopicIdForWizardInit();
    const upFlow: DigitalWizardFlow = {
      ...body.flow,
      steps: sortedSteps,
    };
    const digitalWizard = new this.model({
      ...body,
      flow: upFlow,
      topicId,
      createdBy: req.user._id,
    });
    return digitalWizard.save();
  }

  async get(id: string) {
    return this.helperService.findByIdOrThrow(id);
  }

  private validateOwnershipSlots(
    ownershipConfiguration: OwnershipConfiguration,
    filledOwnershipSlots: FillableSlotDto[],
  ) {
    const idsA = ownershipConfiguration.slots.map((slot) => slot.id).sort();
    const idsB = filledOwnershipSlots.map((slot) => slot.id).sort();

    const isMatchedWithTemplate = isEqual(idsA, idsB);
    if (!isMatchedWithTemplate) {
      throw new WizardOwnershipSlotsNotCompatibleWithFilledOwnSlotsException(
        `filled ownership slots are not compatible with ownership configuration`,
      );
    }

    const filledOwnershipSlotsMap = new Map(
      filledOwnershipSlots.map((e) => [e.id, e.user]),
    );

    return ownershipConfiguration.slots.map((slot) => ({
      slot_id: slot.id,
      user: new Types.ObjectId(filledOwnershipSlotsMap.get(slot.id)),
      path: userSrcToRefMap[slot.src],
    }));
  }

  private validateFinalReviewer(
    flow: DigitalWizardFlow,
    dto: FillSlotDataFlowDto,
  ) {
    if (flow?.final_reviewer && !dto?.final_reviewer) {
      throw new WizardFlowFinalReviewerRequiredException(
        `final reviewer is required`,
      );
    }
  }

  private validateFlowSteps(
    digitalWizard: DigitalWizard,
    body: FillSlotDataForSingleIssueTypeDto,
  ) {
    this.validateFinalReviewer(digitalWizard.flow, body.flow);
    const idsA = digitalWizard.flow.steps.map((slot) => slot.id).sort();
    const idsB = body.flow.steps.map((slot) => slot.id).sort();

    const isMatchedWithTemplate = isEqual(idsA, idsB);
    if (!isMatchedWithTemplate) {
      throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
        `filled flow steps are not compatible with flow steps`,
      );
    }

    const filledFlowStepsMap = new Map(
      body.flow.steps.map((e) => [e.id, e.user]),
    );
    const stepsAsOwners = digitalWizard.flow.steps
      .filter((step) => step.is_owner)
      .map((step) => ({
        id: step.id,
        value: filledFlowStepsMap.get(step.id),
      }));

    const usedSlotIds = new Set<string>();
    for (const step of stepsAsOwners) {
      const compatibleSlot = body.filled_ownership_slots.find(
        (slot) => slot.user === step.value && !usedSlotIds.has(slot.id),
      );
      if (!compatibleSlot) {
        throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
          `filled flow steps are not compatible with flow steps`,
        );
      }
      usedSlotIds.add(compatibleSlot.id);
    }

    return digitalWizard.flow.steps.map((step) => ({
      step_id: step.id,
      user: new Types.ObjectId(filledFlowStepsMap.get(step.id)),
      path:
        step.type === DigitalWizardFlowStepType.DUMMY_SIGNER
          ? DummySigner.name
          : userSrcToRefMap[step.src],
      status: DocFlowStepStatus.PENDING,
    }));
  }

  private async fillSlotDataForSingleIssueTypeDataInsertion(
    digitalWizard: DigitalWizardDocument,
    owners: DocOwner[],
    flowSteps: DocFlowStep[],
    finalReviewer?: Types.ObjectId,
  ) {
    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      digitalWizard.stage = 2;
      await digitalWizard.save({ session });

      const flow: DocFlow = {
        steps: flowSteps,
        final_reviewer: finalReviewer
          ? {
            user: finalReviewer,
            status: DocFlowStepStatus.PENDING,
          }
          : undefined,
      };
      const doc = new this.docModel({
        wizard: digitalWizard._id,
        owners,
        flow,
      });
      await doc.save({ session });
      await session.commitTransaction();
      return { digitalWizard, doc };
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  }

  private async createTemplateFromFile(
    file: Express.Multer.File,
  ): Promise<DigitalWizardDocTemplate> {
    const bufferToImageResponses =
      await this.pdfToImageService.convertPdfBufferToImages(file.buffer);

    const pages: DigitalWizardDocTemplatePage[] = [];

    for (const response of bufferToImageResponses) {
      const key = uuid() + '.png';
      const src = await this.s3Service.getSingleFileUrlAsync(
        response.image_buffer,
        S3Bucket.PUBLIC,
        key,
      );

      pages.push({
        no: response.no,
        src,
        dimensions: response.dimensions,
      });
    }

    const key = uuid() + '.pdf';
    const src = await this.s3Service.getSingleFileUrlAsync(
      file.buffer,
      S3Bucket.PUBLIC,
      key,
    );

    return {
      src,
      pages,
    };
  }

  private async validateAndPrepareData(
    id: string,
    body: FillSlotDataForSingleIssueTypeDto,
  ) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(1, digitalWizard.stage);
    const owners = this.validateOwnershipSlots(
      digitalWizard.ownership_configuration,
      body.filled_ownership_slots,
    );
    const flowSteps = this.validateFlowSteps(digitalWizard, body);

    return {
      digitalWizard,
      owners,
      flowSteps,
    };
  }

  private async checkValueExistInDb(
    ids: (string | Types.ObjectId)[],
    path: string,
  ) {
    switch (path) {
      case InternalUser.name:
        return this.internalUserHelper.findMultipleByIdOrThrow(ids);
      case ExternalUser.name:
        return this.externalUserHelper.findMultipleByIdOrThrow(ids);
      case DummySigner.name:
        return this.dummySignerHelper.findMultipleByIdOrThrow(ids);
      default:
        throw new InternalErrorException('invalid path');
    }
  }

  private async handOverToDbValidation(
    recordArrays: { user: Types.ObjectId; path: string }[][],
  ) {
    const records = recordArrays.flat();
    const uniqueRecords = records.filter(
      (record, index, self) =>
        index ===
        self.findIndex(
          (r) => r.user.equals(record.user) && r.path === record.path,
        ),
    );
    const grouped: Record<string, { user: Types.ObjectId; path: string }[]> =
      uniqueRecords.reduce(
        (acc, item) => {
          const key = item.path;
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(item);
          return acc;
        },
        {} as Record<string, { user: Types.ObjectId; path: string }[]>,
      );

    const promises = Object.values(grouped).map((items) =>
      this.checkValueExistInDb(
        items.map((item) => item.user),
        items[0].path,
      ),
    );
    return Promise.all(promises);
  }

  async fillSlotDataForSingleIssueType(
    id: string,
    body: FillSlotDataForSingleIssueTypeDto,
  ) {
    const { digitalWizard, owners, flowSteps } =
      await this.validateAndPrepareData(id, body);

    const finalReviewer = body.flow.final_reviewer
      ? new Types.ObjectId(body.flow.final_reviewer)
      : undefined;

    await this.handOverToDbValidation([
      owners,
      flowSteps,
      finalReviewer
        ? [
          {
            user: finalReviewer,
            path: InternalUser.name,
          },
        ]
        : [],
    ]);

    return this.fillSlotDataForSingleIssueTypeDataInsertion(
      digitalWizard,
      owners,
      flowSteps,
      finalReviewer,
    );
  }

  private validateDocTemplate(
    body: UpdateDocTemplateDto,
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
  ): DigitalWizardDocTemplate {
    const idsA = digitalWizard.flow.steps
      .filter((step) =>
        [
          DigitalWizardFlowStepType.DUMMY_SIGNER,
          DigitalWizardFlowStepType.SIGNER,
        ].includes(step.type as DigitalWizardFlowStepType),
      )
      .map((step) => step.id)
      .sort();
    const idsB = Array.from(
      new Set(
        body.pages
          .flatMap((page) => page.image_components)
          .map((component) => component.flow_step_id),
      ),
    ).sort();

    const isMatchedWithTemplate = isEqual(idsA, idsB);
    if (!isMatchedWithTemplate) {
      throw new WizardProvidedTemplateDataNotCompatibleWithFlowStepsException(
        `Sign provided template data is not compatible with digital wizard flow steps`,
      );
    }

    if (!digitalWizard?.doc_template) {
      throw new InternalErrorException('digalWizard.doc_template undefined');
    }

    const idsC = Array.from(
      new Set(
        body.pages
          .flatMap((page) => page.text_components)
          .map((component) => component.flow_step_id),
      ),
    ).sort();

    if (idsC.length) {
      const idsD = digitalWizard.flow.steps
        .filter(
          (step) =>
            [
              DigitalWizardFlowStepType.REVIEWER,
              DigitalWizardFlowStepType.SIGNER,
            ].includes(step.type as DigitalWizardFlowStepType) &&
            idsC.includes(step.id),
        )
        .map((step) => step.id)
        .sort();

      const isMatchedWithTemplate2 = isEqual(idsC, idsD);
      if (!isMatchedWithTemplate2) {
        throw new WizardProvidedTemplateDataNotCompatibleWithFlowStepsException(
          `provided template data is not compatible with digital wizard flow steps`,
        );
      }
    }

    const pageNums = new Set<number>();
    const pages: DigitalWizardDocTemplatePage[] = [];
    for (const page of digitalWizard.doc_template.pages) {
      const founded = body.pages.find(
        (p) => p.no === page.no && !pageNums.has(p.no),
      );
      if (!founded) {
        throw new WizardProvidedTemplateDataNotCompatibleWithTemplateException(
          `provided template data is not compatible with template`,
        );
      }

      pageNums.add(founded.no);
      const completedPage: DigitalWizardDocTemplatePage = {
        ...page,
        resized_dimensions: founded.resized_dimensions,
        image_components: founded.image_components,
        text_components: founded.text_components,
      };
      pages.push(completedPage);
    }

    return {
      ...digitalWizard.doc_template,
      pages,
    };
  }

  async updateDocTemplate(id: string, body: UpdateDocTemplateDto) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(0, digitalWizard.stage);
    const updatedTempalte = this.validateDocTemplate(
      body,
      digitalWizard.toObject(),
    );
    digitalWizard.doc_template = updatedTempalte;
    digitalWizard.stage = 1;
    return digitalWizard.save();
  }

  async flowReady(id: string) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(2, digitalWizard.stage);
    digitalWizard.stage = 3;
    const queueResultPromise = this.buildAncQueueFlowReadyMailsAndNotifications(
      digitalWizard.toObject(),
    );
    const docPromise = await digitalWizard.save();
    return (await Promise.all([queueResultPromise, docPromise]))[1];
  }

  private async prepareDataForPreview(
    docTemplate: DigitalWizardDocTemplate,
  ): Promise<PdfBuilderOptionsV2> {
    const bufferPromise = this.customFetchService.fetchFileBuffer(
      docTemplate.src,
    );
    const pagePromises = docTemplate.pages.map(async (page) => ({
      no: page.no,
      dimensions: page.dimensions,
      image_components:
        page.image_components?.map((component) => ({
          position: component.position,
          dimensions: component.dimensions,
          buffer: readFileSync(this.signaturePlaceholderPath),
        })) || [],
      text_components:
        page.text_components?.map((component) => ({
          position: component.position,
          dimensions: component.dimensions,
          value: 'Comment here',
          font: component.font,
        })) || [],
      resized_dimensions: page.resized_dimensions,
    }));
    const [buffer, pages] = await Promise.all([
      bufferPromise,
      Promise.all(pagePromises),
    ]);

    return {
      buffer,
      pages,
    };
  }

  async previewDocTemplateForWizard(id: string, body: UpdateDocTemplateDto) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(0, digitalWizard.stage);
    const updatedTempalte = this.validateDocTemplate(
      body,
      digitalWizard.toObject(),
    );
    const pdfBuilderOptions = await this.prepareDataForPreview(updatedTempalte);

    return this.pdfBuilderService.buildPdfV2(pdfBuilderOptions);
  }

  private expandDocFlow(
    step: DocFlowStep,
    wizardFlowSteps: DigitalWizardFlowStep[],
  ) {
    const wizardFlowStep = wizardFlowSteps.find((b) => b.id === step.step_id);
    if (!wizardFlowStep)
      throw new InternalErrorException('wizardFlowStep not found');
    return {
      step_id: step.step_id,
      user: step.user,
      path: step.path,
      status: step.status,
      text_items: step.text_items,
      completed_at: step.completed_at,
      step_name: wizardFlowStep.step_name,
      type: wizardFlowStep.type,
      src: wizardFlowStep.src,
      is_required_kyc: wizardFlowStep.is_required_kyc,
      is_owner: wizardFlowStep.is_owner,
      prerequisite_steps: wizardFlowStep.prerequisite_steps,
      mails_enabled: wizardFlowStep.mails_enabled,
      notifications_enabled: wizardFlowStep.notifications_enabled,
    };
  }



  async buildAncQueueFlowReadyMailsAndNotifications(
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
  ) {
    const docs = await this.docModel
      .find({ wizard: digitalWizard._id })
      .populate([
        {
          path: 'flow.steps.user',
          select: BASE_USER_FIELD_SELECTION_V2,
        },
        {
          path: 'flow.final_reviewer.user',
          select: BASE_USER_FIELD_SELECTION_V2,
        },
      ])
      .lean();

    if (!docs.length) return;

    const issueMode = digitalWizard.issue_mode as DigitalWizardIssueMode;
    const isBulk = issueMode === DigitalWizardIssueMode.BULK;
    const notificationTitle = 'New Notification';
    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (
      to: string,
      recipient: string,
      stepName: string,
      href: string,
    ) => {
      const context: WizardFlowStartedMailContext = {
        title: MailSubjectEnum.WIZARD_FLOW_STARTED_ACK,
        recipient,
        stepName,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.WIZARD_FLOW_STARTED_ACK,
          template: MailTemplateEnum.WIZARD_FLOW_STARTED_ACK,
          to,
        },
      });
    };

    const buildExternalRedirection = (extRef: Types.ObjectId | undefined, wizard: Types.ObjectId) => {
      if (!extRef) return;

      const tData: ExternalSigningEventTokenPayload = {
        extRef: extRef.toString(),
        wizardId: wizard.toString()
      }
      const token = this.cryptoService.encrypt(JSON.stringify(tData));
      return `${this.internalClientAppBaseUrl}${getExternalUserJobsView(token)}`
    }

    const pushNotificationJob = (
      to: any,
      message: string,
      view: string,
      jobType: NotificationQueueJobDataType,
    ) => {
      const notificationBody: NotificationBody = {
        title: notificationTitle,
        message,
        notifier: 'System',
        to,
        view,
      };
      notificationQJobs.push({
        data: {
          body: notificationBody,
          jobType,
        },
      });
    };

    const pushFcmJobs = async (
      to: any,
      message: string,
      isInternal: boolean,
    ) => {
      const sessions =
        await this.userSessionHelperService.getFCMsupportedSessions(
          to,
          isInternal
            ? (expireIns.interanalUserSession as StringValue)
            : (expireIns.externalUserSession as StringValue),
        );

      for (const session of sessions) {
        const body: FcmNotificationBody = {
          title: notificationTitle,
          body: message,
          token: session.fcm as string,
        };
        notificationQJobs.push({
          data: {
            body,
            jobType: NotificationQueueJobDataType.SEND,
          },
        });
      }
    };

    const expandedFlows: ExpandedFlowStepWithDocId[] = [];

    for (const doc of docs) {
      expandedFlows.push(
        ...this.helperService.expandFlowStepWithDocId(
          digitalWizard.flow.steps,
          doc.flow.steps,
          doc._id,
        ),
      );
    }

    const uniqueExpandedFlows = uniqueBy(expandedFlows, [
      'step_id',
      'user._id',
    ]);

    const flowsWithoutDummySigners = uniqueExpandedFlows.filter(
      (step) => step.type !== DigitalWizardFlowStepType.DUMMY_SIGNER,
    );

    for (const flow of flowsWithoutDummySigners) {
      const isInternal = flow.src === UserSrc.INTERNAL;
      const user = flow.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      const actionName =
        flow.type === DigitalWizardFlowStepType.REVIEWER
          ? 'review'
          : 'review & Sign';
      const view = isBulk
        ? getJobView(issueMode, digitalWizard._id)
        : getTaskView(issueMode, digitalWizard._id, flow.docId);

      if (flow.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : buildExternalRedirection(extRef, digitalWizard._id)}`;
        pushMailJob(user.email, user.firstName, actionName, href);
      }

      if (flow.notifications_enabled) {
        const message = `You have document(s) to ${actionName} under ${digitalWizard.title}.`;
        isInternal
          ? pushNotificationJob(
            user._id,
            message,
            view,
            NotificationQueueJobDataType.STORE,
          )
          : pushNotificationJob(
            extRef,
            message,
            buildExternalRedirection(extRef, digitalWizard._id) ?? '',
            NotificationQueueJobDataType.EXT_EVENT,
          );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }

    const finalReviewer =
      docs[0].flow?.final_reviewer && digitalWizard.flow?.final_reviewer
        ? this.docHelperService.expandFinalReviewer(
          digitalWizard.flow.final_reviewer,
          docs[0].flow.final_reviewer,
        )
        : undefined;

    if (finalReviewer) {
      const actionName = 'final review';
      const view = isBulk
        ? getJobView(issueMode, digitalWizard._id)
        : getTaskView(issueMode, digitalWizard._id, docs[0]._id);

      const finalReviewerUser =
        finalReviewer.user as unknown as InternalUserDocument;

      if (finalReviewerUser?.email && finalReviewer.mails_enabled) {
        const href = `${this.internalClientAppBaseUrl}${view} `;
        pushMailJob(
          finalReviewerUser.email,
          finalReviewerUser.firstName,
          actionName,
          href,
        );
      }

      if (finalReviewer.notifications_enabled) {
        const message = `You have document(s) to ${actionName} under ${digitalWizard.title}.`;
        pushNotificationJob(
          finalReviewerUser._id,
          message,
          view,
          NotificationQueueJobDataType.STORE,
        );
        await pushFcmJobs(finalReviewerUser._id, message, true);
      }
    }

    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  /**
   * Fetch paginated DigitalWizard records with stage=3 and issue_mode=SINGLE, joined with Doc, and compute latest_update.
   * @param paginationDto BasicPaginationDto with skip and limit
   * @returns { data: DigitalWizard[], totalRecords: number }
   */
  async getIssueModeSingleThirdStage(
    req: RbacUserAuthRequest,
    paginationDto: BasicPaginationDto,
  ): Promise<{ data: CustomWizardVariantFirst[]; totalRecords: number }> {
    const userId = req.user._id;

    const matchStage = {
      $match: {
        stage: 3,
        issue_mode: DigitalWizardIssueMode.SINGLE,
        ...(paginationDto?.search
          ? {
            title: {
              $regex: paginationDto.search,
              $options: 'i',
            },
          }
          : {}),
      },
    };
    const lookupDocStage = {
      $lookup: {
        from: 'docs',
        localField: '_id',
        foreignField: 'wizard',
        as: 'doc',
      },
    };
    const unwindDocStage = {
      $unwind: {
        path: '$doc',
        preserveNullAndEmptyArrays: false,
      },
    };
    const groupByWizardStage = {
      $group: {
        _id: '$_id',
        doc: { $first: '$doc' },
        digitalWizard: { $first: '$$ROOT' },
        docCount: { $sum: 1 },
      },
    };
    const matchSingleDocStage = {
      $match: {
        docCount: 1,
      },
    };

    const addLatestUpdateStage = {
      $addFields: {
        latest_update: this.getLatestUpdateField(
          '$doc.flow.steps',
          '$digitalWizard.flow.steps',
          '$doc.flow.final_reviewer',
          '$doc.status',
        ),
      },
    };

    const addActionProgressStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            {
              $map: {
                input: '$doc.flow.steps',
                as: 's',
                in: {
                  stepId: '$$s.step_id',
                  stepName: {
                    $let: {
                      vars: {
                        slot: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: '$digitalWizard.flow.steps',
                                cond: { $eq: ['$$this.id', '$$s.step_id'] },
                              },
                            },
                            0,
                          ],
                        },
                      },
                      in: '$$slot.step_name',
                    },
                  },
                  status: '$$s.status',
                  responsible: {
                    $cond: [{ $eq: ['$$s.user', userId] }, true, false],
                  },
                  completed_at: '$$s.completed_at',
                },
              },
            },
          ],
        },
      },
    };

    const addFinalReviewerStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            '$actionProgress',
            {
              $cond: [
                { $ifNull: ['$doc.flow.final_reviewer', false] },
                [
                  {
                    stepId: finalReviewerStep.id,
                    stepName: finalReviewerStep.name,
                    status: '$doc.flow.final_reviewer.status',
                    responsible: {
                      $cond: [
                        { $eq: ['$doc.flow.final_reviewer.user', userId] },
                        true,
                        false,
                      ],
                    },
                    completed_at: '$doc.flow.final_reviewer.completed_at',
                  },
                ],
                [],
              ],
            },
          ],
        },
      },
    };

    // Add a match stage after unwindDocStage to filter docs where mockUserId is in doc.flow.steps.user or doc.flow.final_reviewer
    const matchUserInStepsOrFinalReviewerStage = {
      $match: {
        $or: [
          { 'doc.flow.steps.user': userId },
          { 'doc.flow.final_reviewer.user': userId },
        ],
      },
    };
    // Only project the required fields
    const projectFieldsStage = {
      $project: {
        _id: 0,
        id: '$_id',
        title: '$digitalWizard.title',
        issue_mode: '$digitalWizard.issue_mode',
        createdAt: '$digitalWizard.createdAt',
        updatedAt: '$digitalWizard.updatedAt',
        latest_update: 1,
        status: '$doc.status',
        actionProgress: 1,
      },
    };
    const sortStage = {
      $sort: {
        createdAt: -1,
      },
    };

    // Build data facet stages dynamically
    const dataFacetStages: any[] = [projectFieldsStage, sortStage];
    if (paginationDto?.skip)
      dataFacetStages.push({ $skip: paginationDto.skip });
    if (paginationDto?.limit)
      dataFacetStages.push({
        $limit: paginationDto.limit,
      });
    const facetStage = {
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    };

    const pipeline = [
      matchStage,
      lookupDocStage,
      unwindDocStage,
      matchUserInStepsOrFinalReviewerStage,
      groupByWizardStage,
      matchSingleDocStage,
      addLatestUpdateStage,
      addActionProgressStage,
      addFinalReviewerStage,
      facetStage,
    ];
    const result = await this.model
      .aggregate<{
        data: CustomWizardVariantFirst[];
        totalRecords: { count: number };
      }>(pipeline)
      .exec();
    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async previewDoc(docTemplate: DigitalWizardDocTemplate, doc: DocDocument) {
    const pdfBuilderOptions = await this.docHelperService.getPdfBuilderOptions(
      docTemplate,
      doc,
    );
    return this.pdfBuilderService.buildPdfV2(pdfBuilderOptions);
  }

  private async isUserInStepsOrFinalReviewer(
    userId: Types.ObjectId | string,
    docFlowSteps: DocFlowStep[],
    finalReviewer?: Types.ObjectId,
  ) {
    const id = toObjectId(userId);
    const isUserInSteps = docFlowSteps.some((step) => id.equals(step.user._id));
    const isUserInFinalReviewer = finalReviewer && id.equals(finalReviewer._id);

    if (isUserInSteps || isUserInFinalReviewer) return true;

    throw new WizardUserNotInStepsOrFinalReviewerException(
      'User is not in steps or final reviewer 1',
    );
  }

  private isUserFinalReviwer(
    userId: Types.ObjectId | string,
    finalReviewer?: Types.ObjectId,
  ): boolean {
    const id = toObjectId(userId);
    return !!finalReviewer && id.equals(finalReviewer._id);
  }

  async getNonFinalizedDocPreview(
    userId: Types.ObjectId,
    id: string,
    itemId: string,
    query: QueryGetNonFinalizedDocPreview,
    isExternal: boolean = false
  ) {
    // const userId = req.user._id;
    const digitalWizard = await this.helperService.findByIdOrThrow(id);

    let docId = toObjectId(itemId);

    if (query?.nav)
      docId = await this.docHelperService.getBeforeOrAfterDocId(
        itemId,
        userId,
        digitalWizard._id,
        query.nav,
      );

    const doc = await this.docHelperService.getDocByWizardOrThrow<PopulatedDoc>(
      digitalWizard._id,
      docId,
      [
        {
          path: 'flow.steps.user',
          select: BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
          populate: {
            path: 'signer',
            strictPopulate: false,
          },
        },
        {
          path: 'flow.final_reviewer.user',
          select: BASE_USER_FIELD_SELECTION_V2,
          populate: {
            path: 'signer',
          },
        },
      ],
    );

    await this.isUserInStepsOrFinalReviewer(
      userId,
      doc.flow.steps,
      doc.flow.final_reviewer?.user,
    );

    const docTemplate = this.helperService.getDocTemplate(digitalWizard);

    const buffer = await this.previewDoc(docTemplate, doc);
    let signature: SignPopulatedInternalUserDocument['signer'] | null;
    if (isExternal) {
      signature =
        (
          await this.externalUserHelper.findByIdOrThrow<SignPopulatedInternalUserDocument>(
            userId.toString(),
            [{ path: 'signer' }],
          )
        ).signer || null;
    } else {
      signature =
        (
          await this.internalUserHelper.findByIdOrThrow<SignPopulatedInternalUserDocument>(
            userId.toString(),
            [{ path: 'signer' }],
          )
        ).signer || null;
    }

    const prevNavigationPromise = this.docHelperService.getNavDoc(
      docId,
      userId,
      digitalWizard._id,
      NavEnum.PREVIOUS,
    );
    const nextNavigationPromise = this.docHelperService.getNavDoc(
      docId,
      userId,
      digitalWizard._id,
      NavEnum.NEXT,
    );

    const [prevNavigation, nextNavigation] = await Promise.all([
      prevNavigationPromise,
      nextNavigationPromise,
    ]);

    const navigation: IDocNavignation = {
      previous: prevNavigation,
      next: nextNavigation,
    };

    const payload: GetDocForSingleIssueTypeResponse['payload'] = {
      actions: this.getUserSpecificActions(
        digitalWizard.doc_template,
        doc.flow.steps,
        userId,
      ),
      timeline: this.generateTimeline(digitalWizard, doc, userId.toString()),
      signature,
      metainfo: {
        wizard: digitalWizard._id,
        document: doc._id,
        isFinalReviwer: this.isUserFinalReviwer(
          userId,
          doc.flow.final_reviewer?.user,
        ),
      },
      navigation,
    };

    console.log('service returned', payload);

    return { payload, buffer };
  }

  private getUserSpecificActions(
    template: DigitalWizardDocument['doc_template'],
    actions: DocDocument['flow']['steps'] | PopulatedDoc['flow']['steps'],
    user: Types.ObjectId,
  ): UserSpecificActions[] {
    if (!template?.pages?.length) return [];

    // Collect all step_ids for the current user with pending status
    const userStepIds = new Set(
      actions
        .filter(
          (action) =>
            action.status === 'pending' && action.user?.equals?.(user),
        )
        .map((action) => action.step_id),
    );

    return template.pages.map((page, index) => {
      const signatures =
        page.image_components?.filter((ic) =>
          userStepIds.has(ic.flow_step_id),
        ) ?? [];
      const comments =
        page.text_components?.filter((tc) =>
          userStepIds.has(tc.flow_step_id),
        ) ?? [];

      return {
        page: index,
        resized_dimensions: page.resized_dimensions,
        signatures,
        comments,
      };
    });
  }

  private generateTimeline(
    wizard: DigitalWizardDocument,
    document: PopulatedDoc,
    operator: string,
  ): DocumentTimelineItem[] {
    const result: DocumentTimelineItem[] = [];
    const { steps: actions } = document.flow;

    for (const action of actions) {
      const step = this.expandDocFlow(action, wizard.flow.steps);
      let feasibility: boolean = false;
      if (action.user._id.toString() === operator && step) {
        feasibility = this.actionFeasibility(
          wizard.flow.force_sequence,
          action,
          wizard.flow.steps,
          actions,
        );
      }
      const isOwner = action.user.equals(new Types.ObjectId(operator));
      const item: DocumentTimelineItem = {
        step: action.step_id,
        status: action.status,
        operator: action.user,
        name: step?.step_name || 'Unknown',
        type: step?.type as DigitalWizardFlowStepType,
        feasibility,
        isOwner,
        isKycRequired: step.is_required_kyc,
        completed_at: step.completed_at,
      };
      result.push(item);
    }
    return result;
  }

  private actionFeasibility(
    sequence: boolean,
    action:
      | PopulatedDoc['flow']['steps'][number]
      | DocDocument['flow']['steps'][number],
    steps: DigitalWizardDocument['flow']['steps'],
    actions: PopulatedDoc['flow']['steps'] | DocDocument['flow']['steps'],
  ): boolean {
    if (sequence) {
      const currentIndex = steps.findIndex((f) => f.id === action.step_id);
      if (currentIndex <= 0) return true; // First step or not found, always feasible

      const prevStep = steps[currentIndex - 1];
      const prevAction = actions.find((f) => f.step_id === prevStep.id);

      if (!prevAction) return true; // If previous action not found, allow (or throw if strict)

      const prevStatus = this.expandDocFlow(prevAction, steps).status;
      return prevStatus !== 'pending';
    } else {
      const currentStep = this.expandDocFlow(action, steps);
      if (!currentStep.prerequisite_steps?.length) return true;

      // If any prerequisite step is still pending, not feasible
      return !actions.some(
        (f) =>
          currentStep.prerequisite_steps.includes(f.step_id) &&
          f.status === 'pending',
      );
    }
  }

  async getAll(
    paginationDto: BasicPaginationDto,
  ): Promise<{ data: CustomWizardVariantFirst[]; totalRecords: number }> {
    const matchStage = {
      $match: {
        stage: { $exists: true },
        ...(paginationDto?.search
          ? {
            title: {
              $regex: paginationDto.search,
              $options: 'i',
            },
          }
          : {}),
      },
    };

    const docsLookupStage = {
      $lookup: {
        from: 'docs',
        localField: '_id',
        foreignField: 'wizard',
        as: 'documents',
      },
    };

    const addDocCountStage = {
      $addFields: {
        docCount: { $size: '$documents' },
      },
    };

    const actionProgressStages = [
      { $unwind: { path: '$documents', preserveNullAndEmptyArrays: true } },
      {
        $unwind: {
          path: '$documents.flow.steps',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: {
            groupId: '$_id',
            stepId: '$documents.flow.steps.step_id',
          },
          groupData: { $first: '$$ROOT' },
          totalDocs: { $sum: 1 },
          completedDocs: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$documents.flow.steps.status',
                    DocFlowStepStatus.COMPLETED,
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalFinalReviewer: {
            $sum: {
              $cond: [
                { $ifNull: ['$documents.flow.final_reviewer', false] },
                1,
                0,
              ],
            },
          },
          completedFinalReviewer: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$documents.flow.final_reviewer.status',
                    DocFlowStepStatus.COMPLETED,
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: '$_id.groupId',
          groupData: { $first: '$groupData' },
          steps: {
            $push: {
              stepId: '$_id.stepId',
              progress: {
                $round: [
                  {
                    $multiply: [
                      { $divide: ['$completedDocs', '$totalDocs'] },
                      100,
                    ],
                  },
                  2,
                ],
              },
            },
          },
          totalFinalReviewer: { $sum: '$totalFinalReviewer' },
          completedFinalReviewer: { $sum: '$completedFinalReviewer' },
        },
      },
      {
        $addFields: {
          'groupData.actionProgress': {
            $map: {
              input: '$steps',
              as: 's',
              in: {
                stepId: '$$s.stepId',
                stepName: {
                  $let: {
                    vars: {
                      slot: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: '$groupData.flow.steps',
                              cond: { $eq: ['$$this.id', '$$s.stepId'] },
                            },
                          },
                          0,
                        ],
                      },
                    },
                    in: '$$slot.step_name',
                  },
                },
                progress: '$$s.progress',
              },
            },
          },
        },
      },
      {
        $addFields: {
          'groupData.actionProgress': {
            $concatArrays: [
              '$groupData.actionProgress',
              {
                $cond: [
                  { $gt: ['$totalFinalReviewer', 0] },
                  [
                    {
                      stepId: finalReviewerStep.id,
                      stepName: finalReviewerStep.name,
                      progress: {
                        $round: [
                          {
                            $multiply: [
                              {
                                $divide: [
                                  '$completedFinalReviewer',
                                  '$totalFinalReviewer',
                                ],
                              },
                              100,
                            ],
                          },
                          2,
                        ],
                      },
                    },
                  ],
                  [],
                ],
              },
            ],
          },
        },
      },
      {
        $replaceRoot: { newRoot: '$groupData' },
      },
    ];

    const projectFieldsStage = {
      $project: {
        _id: 0,
        id: '$_id',
        title: 1,
        stage: 1,
        issue_mode: 1,
        createdAt: 1,
        updatedAt: 1,
        template: 1,
        docCount: 1,
        actionProgress: 1,
      },
    };
    const sortStage = {
      $sort: {
        createdAt: -1,
      },
    };

    // Build data facet stages dynamically
    const dataFacetStages: any[] = [projectFieldsStage, sortStage];
    if (paginationDto?.skip)
      dataFacetStages.push({ $skip: paginationDto.skip });
    if (paginationDto?.limit)
      dataFacetStages.push({
        $limit: paginationDto.limit,
      });
    const facetStage = {
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    };
    const pipeline = [
      matchStage,
      docsLookupStage,
      addDocCountStage,
      ...actionProgressStages,
      facetStage,
    ];
    const result = await this.model
      .aggregate<{
        data: CustomWizardVariantFirst[];
        totalRecords: { count: number };
      }>(pipeline)
      .exec();
    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async createFromTemplate(
    req: RbacUserAuthRequest,
    id: string,
    body: CreateDigitalWizardFromTemplateDto,
  ) {
    const wizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardStageEqualOrGreater(1, wizard.stage);
    this.helperService.ensureWizardSavedAsTemplate(wizard);
    const docTemplate = this.helperService.getDocTemplate(wizard);
    const topicId = await this.getTopicIdForWizardInit();
    const newWizard = new this.model({
      ...body,
      topicId,
      createdBy: req.user._id,
      flow: wizard.flow,
      ownership_configuration: wizard.ownership_configuration,
      doc_template: docTemplate,
      stage: 1,
    });
    return newWizard.save();
  }

  async getTemplates() {
    const result = await this.model.aggregate<{
      id: string;
      label: string;
      flow: DigitalWizardDocument['flow'];
      ownership_configuration: DigitalWizardDocument['ownership_configuration'];
      tumbler: string;
      pages_count: number;
    }>([
      { $match: { template: { $exists: true }, stage: { $gte: 1 } } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          label: '$template.name',
          flow: '$flow',
          ownership_configuration: '$ownership_configuration',
          tumbler: {
            $cond: [
              {
                $and: [
                  { $isArray: '$doc_template.pages' },
                  { $gt: [{ $size: '$doc_template.pages' }, 0] },
                  {
                    $ifNull: [
                      { $arrayElemAt: ['$doc_template.pages.src', 0] },
                      false,
                    ],
                  },
                ],
              },
              { $arrayElemAt: ['$doc_template.pages.src', 0] },
              null,
            ],
          },
          pages_count: {
            $cond: [
              { $isArray: '$doc_template.pages' },
              { $size: '$doc_template.pages' },
              0,
            ],
          },
        },
      },
    ]);
    return result;
  }

  async uploadTemplate(id: string, file: Express.Multer.File) {
    const wizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(0, wizard.stage);
    const docTemplate = await this.createTemplateFromFile(file);
    wizard.doc_template = docTemplate;
    return wizard.save();
  }

  async previewDocTemplateForConfigure(id: string) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    const pdfBuilderOptions = await this.prepareDataForPreview(
      digitalWizard.doc_template as DigitalWizardDocTemplate,
    );
    return this.pdfBuilderService.buildPdfV2(pdfBuilderOptions);
  }

  private ensureUniqueOwnershipGroups(ownerGroups: FilledOwnershipGroup[]) {
    const seen = new Set<string>();
    for (const arr of ownerGroups) {
      const key = arr.slots
        .map((o) => o.user.trim())
        .sort()
        .join(',');
      if (seen.has(key)) {
        throw new WizardDuplicateOwnershipGroupException(
          `Duplicate ownership group found: ${key} `,
        );
      }
      seen.add(key);
    }
  }

  private async validateAndPrepareDataForMultipleIssueType(
    id: string,
    body: FillSlotDataForMultipleIssueTypeDto,
  ) {
    this.ensureUniqueOwnershipGroups(body.ownership_groups);
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardIsInRequiredStage(1, digitalWizard.stage);
    this.helperService.ensureIssueMode(
      digitalWizard,
      DigitalWizardIssueMode.BULK,
    );

    const ownerGroups: DocOwner[][] = [];

    for (const group of body.ownership_groups) {
      const owners = this.validateOwnershipSlots(
        digitalWizard.ownership_configuration,
        group.slots,
      );
      ownerGroups.push(owners);
    }

    const docs = this.validateFlowStepsForMultipleIssueType(
      digitalWizard,
      body,
      ownerGroups,
    );

    return {
      digitalWizard,
      docs,
    };
  }

  private validateFlowStepsForMultipleIssueType(
    digitalWizard: DigitalWizard,
    body: FillSlotDataForMultipleIssueTypeDto,
    ownerGroups: DocOwner[][],
  ): DistinctDocData[] {
    this.validateFinalReviewer(digitalWizard.flow, body.flow);
    const idsA = digitalWizard.flow.steps.map((slot) => slot.id).sort();
    const idsB = body.flow.steps.map((slot) => slot.id).sort();

    const isMatchedWithTemplate = isEqual(idsA, idsB);
    if (!isMatchedWithTemplate) {
      throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
        `filled flow steps are not compatible with flow steps 1`,
      );
    }

    const filledFlowStepsMap = new Map(
      body.flow.steps.map((e) => [e.id, e.user]),
    );
    const stepsAsOwners = digitalWizard.flow.steps
      .filter((step) => step.is_owner)
      .map((step) => ({
        id: step.id,
        value: filledFlowStepsMap.get(step.id),
      }));

    const usedSlotIds = new Set<string>();
    for (const step of stepsAsOwners) {
      if (!ownerGroups.length) {
        throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
          `ownership groups are not compatible with flow steps`,
        );
      }
      const ownershipGroupTemplate = ownerGroups[0];
      const compatibleSlot = ownershipGroupTemplate.find(
        (slot) => slot.slot_id === step.value && !usedSlotIds.has(slot.slot_id),
      );
      if (!compatibleSlot) {
        throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
          `filled flow steps are not compatible with flow steps 2`,
        );
      }
      usedSlotIds.add(compatibleSlot.slot_id);
    }

    return ownerGroups.map((owners) => {
      const steps = digitalWizard.flow.steps.map((step) => {
        let userOrStepId: string | Types.ObjectId | undefined =
          filledFlowStepsMap.get(step.id);
        if (!userOrStepId) {
          throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
            `filled flow steps are not compatible with flow steps 3`,
          );
        }
        if (step.is_owner) {
          const owner = owners.find((o) => o.slot_id === userOrStepId);
          if (!owner) {
            throw new WizardFlowStepSlotsNotComaptibleWithFilledFlowStepsException(
              `ownership groups are not compatible with flow steps`,
            );
          }

          userOrStepId = owner.user._id;
        }

        this.commonHelperService.ensureValidObjectId(userOrStepId);

        return {
          step_id: step.id,
          user: toObjectId(userOrStepId),
          path:
            step.type === DigitalWizardFlowStepType.DUMMY_SIGNER
              ? DummySigner.name
              : userSrcToRefMap[step.src],
          status: DocFlowStepStatus.PENDING,
        };
      });

      return {
        owners,
        steps,
      };
    });
  }

  private async fillSlotDataForMultipleIssueTypeDataInsertion(
    digitalWizard: DigitalWizardDocument,
    distinctDocItems: DistinctDocData[],
    finalReviewer?: Types.ObjectId,
  ) {
    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      digitalWizard.stage = 2;
      await digitalWizard.save({ session });

      const final_reviewer = finalReviewer
        ? {
          user: finalReviewer,
          status: DocFlowStepStatus.PENDING,
        }
        : undefined;

      const docItems = distinctDocItems.map((item) => ({
        wizard: digitalWizard._id,
        owners: item.owners,
        flow: {
          steps: item.steps,
          final_reviewer,
        },
      }));

      const docs = await this.docModel.insertMany(docItems, {
        session,
      });
      await session.commitTransaction();
      return { digitalWizard, docs };
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  }

  async fillSlotDataForMultipleIssueType(
    id: string,
    body: FillSlotDataForMultipleIssueTypeDto,
  ) {
    const { digitalWizard, docs } =
      await this.validateAndPrepareDataForMultipleIssueType(id, body);

    const finalReviewer = body.flow?.final_reviewer
      ? new Types.ObjectId(body.flow.final_reviewer)
      : undefined;

    await this.handOverToDbValidation([
      docs.flatMap((doc) => doc.owners),
      docs.flatMap((doc) => doc.steps),
      finalReviewer
        ? [
          {
            user: finalReviewer,
            path: InternalUser.name,
          },
        ]
        : [],
    ]);

    return this.fillSlotDataForMultipleIssueTypeDataInsertion(
      digitalWizard,
      docs,
      finalReviewer,
    );
  }

  private getLatestUpdateField(
    docFlowStepsInput: string,
    wizardFlowStepsInput: string,
    docFinalReviewerInput: string,
    docStatusInput: string,
  ) {
    return {
      $switch: {
        branches: [
          {
            case: { $eq: [docStatusInput, DocStatus.INITIATED] },
            then: {
              $let: {
                vars: {
                  completedSteps: {
                    $filter: {
                      input: docFlowStepsInput,
                      as: 'step',
                      cond: { $eq: ['$$step.status', 'completed'] },
                    },
                  },
                  isFinalReviewExistAndCompleted: {
                    $cond: {
                      if: {
                        $and: [
                          { $ne: [docFinalReviewerInput, null] },
                          {
                            $eq: [
                              `${docFinalReviewerInput}.status`,
                              'completed',
                            ],
                          },
                        ],
                      },
                      then: true,
                      else: false,
                    },
                  },
                },
                in: {
                  $cond: [
                    {
                      $and: [
                        { $gt: [{ $size: '$$completedSteps' }, 0] },
                        { $eq: ['$$isFinalReviewExistAndCompleted', false] },
                      ],
                    },
                    // Show latest completed step
                    {
                      $let: {
                        vars: {
                          latestStep: {
                            $arrayElemAt: [
                              {
                                $slice: [
                                  {
                                    $reverseArray: {
                                      $sortArray: {
                                        input: '$$completedSteps',
                                        sortBy: { completed_at: 1 },
                                      },
                                    },
                                  },
                                  1,
                                ],
                              },
                              0,
                            ],
                          },
                        },
                        in: {
                          $let: {
                            vars: {
                              matchedStep: {
                                $arrayElemAt: [
                                  {
                                    $filter: {
                                      input: wizardFlowStepsInput,
                                      as: 'wizStep',
                                      cond: {
                                        $eq: [
                                          '$$wizStep.id',
                                          '$$latestStep.step_id',
                                        ],
                                      },
                                    },
                                  },
                                  0,
                                ],
                              },
                            },
                            in: '$$matchedStep.step_name',
                          },
                        },
                      },
                    },
                    // Else → check final review
                    {
                      $cond: [
                        { $eq: ['$$isFinalReviewExistAndCompleted', true] },
                        'Final Review',
                        'No actions were taken yet',
                      ],
                    },
                  ],
                },
              },
            },
          },
          {
            case: { $eq: [docStatusInput, DocStatus.ENDORSED_PUBLIC] },
            then: 'Endorsement',
          },
        ],
        default: 'N/A',
      },
    };
  }

  async getDocsOfStageThreeWizard(
    userId: Types.ObjectId,
    id: string,
    query: BasicPaginationDto,
  ) {
    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        id: '$_id',
        status: 1,
        latest_update: 1,
        _id: 0,
        actionProgress: 1,
        owners: 1,
        title: '$wizardData.title',
        createdAt: 1,
        updatedAt: 1,
      },
    };

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        id: 1,
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];

    const addActionProgressStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            {
              $map: {
                input: '$flow.steps',
                as: 's',
                in: {
                  stepId: '$$s.step_id',
                  stepName: {
                    $let: {
                      vars: {
                        slot: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: '$wizardData.flow.steps',
                                cond: { $eq: ['$$this.id', '$$s.step_id'] },
                              },
                            },
                            0,
                          ],
                        },
                      },
                      in: '$$slot.step_name',
                    },
                  },
                  status: '$$s.status',
                  responsible: {
                    $cond: [{ $eq: ['$$s.user', userId] }, true, false],
                  },
                  completed_at: '$$s.completed_at',
                },
              },
            },
          ],
        },
      },
    };

    const addFinalReviewerStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            '$actionProgress',
            {
              $cond: [
                { $ifNull: ['$flow.final_reviewer', false] },
                [
                  {
                    stepId: finalReviewerStep.id,
                    stepName: finalReviewerStep.name,
                    status: '$flow.final_reviewer.status',
                    responsible: {
                      $cond: [
                        { $eq: ['$flow.final_reviewer.user', userId] },
                        true,
                        false,
                      ],
                    },
                    completed_at: '$flow.final_reviewer.completed_at',
                  },
                ],
                [],
              ],
            },
          ],
        },
      },
    };

    const addDocOwnersStage = [
      { $unwind: '$owners' },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_INTERNAL_USER,
          localField: 'owners.user',
          foreignField: '_id',
          as: 'internalUserDetails',
        },
      },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_EXTERNAL_USER,
          localField: 'owners.user',
          foreignField: '_id',
          as: 'externalUserDetails',
        },
      },
      {
        $addFields: {
          userDetails: {
            $cond: [
              {
                $eq: ['$owners.path', InternalUser.name],
              },
              { $arrayElemAt: ['$internalUserDetails', 0] },
              { $arrayElemAt: ['$externalUserDetails', 0] },
            ],
          },
        },
      },
      {
        $group: {
          _id: '$_id',
          owners: {
            $push: {
              id: '$userDetails._id',
              firstName: '$userDetails.firstName',
              lastName: '$userDetails.lastName',
              email: '$userDetails.email',
            },
          },
          doc: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: ['$doc', { owners: '$owners' }],
          },
        },
      },
    ];

    const { skip, limit } = query;
    if (skip) dataFacetStages.push({ $skip: skip });
    if (limit) dataFacetStages.push({ $limit: limit });

    const result = await this.docModel.aggregate<{
      data: StageThreeWizardDocListItem[];
      totalRecords: { count: number };
    }>([
      {
        $match: {
          wizard: new Types.ObjectId(id),
          $or: [
            { 'flow.steps.user': userId },
            { 'flow.final_reviewer.user': userId },
          ],
        },
      },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
          localField: 'wizard',
          foreignField: '_id',
          as: 'wizardData',
        },
      },
      {
        $unwind: {
          path: '$wizardData',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          latest_update: this.getLatestUpdateField(
            '$flow.steps',
            '$wizardData.flow.steps',
            '$flow.final_reviewer',
            '$status',
          ),
        },
      },
      addActionProgressStage,
      addFinalReviewerStage,
      ...addDocOwnersStage,
      {
        $facet: {
          data: dataFacetStages,
          totalRecords: [{ $count: 'count' }],
        },
      },
    ]);

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async getIssueModeBulkThirdStage(
    req: RbacUserAuthRequest,
    paginationDto: BasicPaginationDto,
  ): Promise<{ data: IssueTypeBulkWizardListItem[]; totalRecords: number }> {
    const userId = req.user._id;

    const matchStage = {
      $match: {
        stage: 3,
        issue_mode: DigitalWizardIssueMode.BULK,
        ...(paginationDto?.search
          ? {
            title: {
              $regex: paginationDto.search,
              $options: 'i',
            },
          }
          : {}),
      },
    };
    const lookupDocStage = {
      $lookup: {
        from: 'docs',
        localField: '_id',
        foreignField: 'wizard',
        as: 'documents',
      },
    };

    const matchUserInStepsOrFinalReviewerStage = {
      $match: {
        $or: [
          { 'documents.flow.steps.user': userId },
          { 'documents.flow.final_reviewer.user': userId },
        ],
      },
    };

    const addResponsibleSlotIdsStage = {
      $addFields: {
        responsibleSlotIds: {
          $setUnion: [
            {
              $reduce: {
                input: { $ifNull: ['$documents', []] },
                initialValue: [],
                in: {
                  $setUnion: [
                    '$$value',
                    {
                      $map: {
                        input: {
                          $filter: {
                            input: { $ifNull: ['$$this.flow.steps', []] },
                            as: 'st',
                            cond: { $eq: ['$$st.user', userId] },
                          },
                        },
                        as: 'st',
                        in: '$$st.step_id',
                      },
                    },
                  ],
                },
              },
            },
            {
              $cond: [
                {
                  $gt: [
                    {
                      $size: {
                        $filter: {
                          input: { $ifNull: ['$documents', []] },
                          as: 'doc',
                          cond: {
                            $eq: ['$$doc.flow.final_reviewer.user', userId],
                          },
                        },
                      },
                    },
                    0,
                  ],
                },
                [finalReviewerStep.id],
                [],
              ],
            },
          ],
        },
      },
    };

    const actionProgressStages = [
      { $unwind: { path: '$documents', preserveNullAndEmptyArrays: true } },
      {
        $unwind: {
          path: '$documents.flow.steps',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: {
            groupId: '$_id',
            stepId: '$documents.flow.steps.step_id',
          },
          groupData: { $first: '$$ROOT' },
          totalDocs: { $sum: 1 },
          completedDocs: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$documents.flow.steps.status',
                    DocFlowStepStatus.COMPLETED,
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalFinalReviewer: {
            $sum: {
              $cond: [
                { $ifNull: ['$documents.flow.final_reviewer', false] },
                1,
                0,
              ],
            },
          },
          completedFinalReviewer: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    '$documents.flow.final_reviewer.status',
                    DocFlowStepStatus.COMPLETED,
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: '$_id.groupId',
          groupData: { $first: '$groupData' },
          steps: {
            $push: {
              stepId: '$_id.stepId',
              progress: {
                $round: [
                  {
                    $multiply: [
                      { $divide: ['$completedDocs', '$totalDocs'] },
                      100,
                    ],
                  },
                  2,
                ],
              },
              userId: '$_id.userId',
            },
          },
          totalFinalReviewer: { $sum: '$totalFinalReviewer' },
          completedFinalReviewer: { $sum: '$completedFinalReviewer' },
        },
      },
      {
        $addFields: {
          'groupData.actionProgress': {
            $sortArray: {
              input: {
                $map: {
                  input: '$steps',
                  as: 's',
                  in: {
                    stepId: '$$s.stepId',
                    stepName: {
                      $let: {
                        vars: {
                          slot: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: '$groupData.flow.steps',
                                  cond: { $eq: ['$$this.id', '$$s.stepId'] },
                                },
                              },
                              0,
                            ],
                          },
                        },
                        in: '$$slot.step_name',
                      },
                    },
                    progress: '$$s.progress',
                    sequence: {
                      $let: {
                        vars: {
                          slot: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: '$groupData.flow.steps',
                                  cond: { $eq: ['$$this.id', '$$s.stepId'] },
                                },
                              },
                              0,
                            ],
                          },
                        },
                        in: '$$slot.sequence',
                      },
                    },
                  },
                },
              },
              sortBy: { sequence: 1 },
            },
          },
        },
      },
      {
        $addFields: {
          'groupData.actionProgress': {
            $concatArrays: [
              '$groupData.actionProgress',
              {
                $cond: [
                  { $gt: ['$totalFinalReviewer', 0] },
                  [
                    {
                      stepId: finalReviewerStep.id,
                      stepName: finalReviewerStep.name,
                      progress: {
                        $round: [
                          {
                            $multiply: [
                              {
                                $divide: [
                                  '$completedFinalReviewer',
                                  '$totalFinalReviewer',
                                ],
                              },
                              100,
                            ],
                          },
                          2,
                        ],
                      },
                    },
                  ],
                  [],
                ],
              },
            ],
          },
        },
      },
      {
        $replaceRoot: { newRoot: '$groupData' },
      },
    ];
    const addDocsCountStage = {
      $addFields: {
        noOfDocs: { $size: '$documents' },
        noOfEdocs: {
          $size: {
            $filter: {
              input: '$documents',
              as: 'doc',
              cond: { $eq: ['$$doc.status', DocStatus.ENDORSED_PUBLIC] },
            },
          },
        },
      },
    };

    const projectFieldsStage = {
      $project: {
        _id: 0,
        id: '$_id',
        title: 1,
        createdAt: 1,
        updatedAt: 1,
        actionProgress: 1,
        noOfDocs: 1,
        noOfEdocs: 1,
        responsibleSlotIds: 1,
      },
    };
    const sortStage = {
      $sort: {
        createdAt: -1,
      },
    };

    const dataFacetStages: any[] = [projectFieldsStage, sortStage];
    if (paginationDto?.skip)
      dataFacetStages.push({ $skip: paginationDto.skip });
    if (paginationDto?.limit)
      dataFacetStages.push({
        $limit: paginationDto.limit,
      });
    const facetStage = {
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    };

    const pipeline = [
      matchStage,
      lookupDocStage,
      addResponsibleSlotIdsStage,
      addDocsCountStage,
      matchUserInStepsOrFinalReviewerStage,
      ...actionProgressStages,
      facetStage,
    ];
    const result = await this.model
      .aggregate<{
        data: IssueTypeBulkWizardListItem[];
        totalRecords: { count: number };
      }>(pipeline)
      .exec();
    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async getWizardLatestExecFlowJob(userId: Types.ObjectId, wizardId: string) {
    return this.recordQueueJobService.getByUserAndWizardLatest(
      userId,
      toObjectId(wizardId),
    );
  }

  async getIssueTypeBulkOverview(
    { id, type }: GetOverviewDataParamsDto,
    query: BasicPaginationDto,
  ) {
    const digitalWizard = await this.helperService.findByIdOrThrow(id);
    this.helperService.ensureWizardStageEqualOrGreater(3, digitalWizard.stage);

    return type === OverviewDataType.SUMMARY
      ? this.getSummaryOverview(digitalWizard._id)
      : this.getDetailedOverview(digitalWizard._id, query);
  }

  async getSummaryOverview(wizard: Types.ObjectId) {
    const pipeline = [
      {
        $match: {
          wizard,
        },
      },
      {
        $facet: {
          stepStats: [
            { $unwind: '$flow.steps' },
            {
              $group: {
                _id: '$flow.steps.step_id',
                completed_count: {
                  $sum: {
                    $cond: [
                      {
                        $eq: [
                          '$flow.steps.status',
                          DocFlowStepStatus.COMPLETED,
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                total_count: { $sum: 1 },
              },
            },
            {
              $lookup: {
                from: CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
                let: { stepId: '$_id' },
                pipeline: [
                  { $match: { _id: wizard } },
                  {
                    $project: {
                      step: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: '$flow.steps',
                                  cond: { $eq: ['$$this.id', '$$stepId'] },
                                },
                              },
                              as: 's',
                              in: '$$s.step_name',
                            },
                          },
                          0,
                        ],
                      },
                      sequence: {
                        $arrayElemAt: [
                          {
                            $map: {
                              input: {
                                $filter: {
                                  input: '$flow.steps',
                                  cond: { $eq: ['$$this.id', '$$stepId'] },
                                },
                              },
                              as: 's',
                              in: '$$s.sequence',
                            },
                          },
                          0,
                        ],
                      },
                    },
                  },
                ],
                as: 'wizardStep',
              },
            },
            {
              $project: {
                step_id: '$_id',
                step_name: { $arrayElemAt: ['$wizardStep.step', 0] },
                sequence: { $arrayElemAt: ['$wizardStep.sequence', 0] },
                completed_count: 1,
                total_count: 1,
              },
            },
            { $sort: { sequence: 1 } }, // <--- sort by sequence ascending
          ],
          finalReview: [
            {
              $match: {
                'flow.final_reviewer.user': { $exists: true, $ne: null },
              },
            },
            {
              $group: {
                _id: null,
                completed_count: {
                  $sum: {
                    $cond: [
                      {
                        $eq: [
                          '$flow.final_reviewer.status',
                          DocFlowStepStatus.COMPLETED,
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                total_count: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                step_id: finalReviewerStep.id,
                step_name: finalReviewerStep.name,
                completed_count: 1,
                total_count: 1,
              },
            },
          ],
          docStats: [
            {
              $group: {
                _id: null,
                endorsedDocCount: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', DocStatus.ENDORSED_PUBLIC] },
                      1,
                      0,
                    ],
                  },
                },
                totalDocs: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                endorsedDocCount: 1,
                totalDocs: 1,
              },
            },
          ],
        },
      },
      {
        $project: {
          steps: '$stepStats',
          final_review_step: { $arrayElemAt: ['$finalReview', 0] },
          endorsedDocCount: { $arrayElemAt: ['$docStats.endorsedDocCount', 0] },
          totalDocs: { $arrayElemAt: ['$docStats.totalDocs', 0] },
        },
      },
    ];

    const result = await this.docModel.aggregate(pipeline as any);

    if (!result.length) {
      throw new InternalErrorException('aggregation malfunction');
    }

    return result[0];
  }

  async getDetailedOverview(id: Types.ObjectId, query: BasicPaginationDto) {
    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        id: '$_id',
        status: 1,
        latest_update: 1,
        actionProgress: 1,
        owners: 1,
        title: '$wizardData.title',
        createdAt: 1,
        updatedAt: 1,
        _id: 0,
      },
    };

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        id: 1,
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];

    const addActionProgressStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            {
              $map: {
                input: '$flow.steps',
                as: 's',
                in: {
                  stepId: '$$s.step_id',
                  stepName: {
                    $let: {
                      vars: {
                        slot: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: '$wizardData.flow.steps',
                                cond: { $eq: ['$$this.id', '$$s.step_id'] },
                              },
                            },
                            0,
                          ],
                        },
                      },
                      in: '$$slot.step_name',
                    },
                  },
                  status: '$$s.status',
                  completed_at: '$$s.completed_at',
                },
              },
            },
          ],
        },
      },
    };

    const addFinalReviewerStage = {
      $addFields: {
        actionProgress: {
          $concatArrays: [
            '$actionProgress',
            {
              $cond: [
                { $ifNull: ['$flow.final_reviewer', false] },
                [
                  {
                    stepId: finalReviewerStep.id,
                    stepName: finalReviewerStep.name,
                    status: '$flow.final_reviewer.status',
                    completed_at: '$flow.final_reviewer.completed_at',
                  },
                ],
                [],
              ],
            },
          ],
        },
      },
    };

    const addDocOwnersStage = [
      { $unwind: '$owners' },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_INTERNAL_USER,
          localField: 'owners.user',
          foreignField: '_id',
          as: 'internalUserDetails',
        },
      },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_EXTERNAL_USER,
          localField: 'owners.user',
          foreignField: '_id',
          as: 'externalUserDetails',
        },
      },
      {
        $addFields: {
          userDetails: {
            $cond: [
              {
                $eq: ['$owners.path', InternalUser.name],
              },
              { $arrayElemAt: ['$internalUserDetails', 0] },
              { $arrayElemAt: ['$externalUserDetails', 0] },
            ],
          },
        },
      },
      {
        $group: {
          _id: '$_id',
          owners: {
            $push: {
              id: '$userDetails._id',
              firstName: '$userDetails.firstName',
              lastName: '$userDetails.lastName',
              email: '$userDetails.email',
            },
          },
          doc: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: ['$doc', { owners: '$owners' }],
          },
        },
      },
    ];

    if (query?.skip) dataFacetStages.push({ $skip: query.skip });
    if (query?.limit) dataFacetStages.push({ $limit: query.limit });

    const result = await this.docModel.aggregate<{
      data: StageThreeWizardDocListItem[];
      totalRecords: { count: number };
    }>([
      {
        $match: {
          wizard: new Types.ObjectId(id),
        },
      },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
          localField: 'wizard',
          foreignField: '_id',
          as: 'wizardData',
        },
      },
      {
        $unwind: {
          path: '$wizardData',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          latest_update: this.getLatestUpdateField(
            '$flow.steps',
            '$wizardData.flow.steps',
            '$flow.final_reviewer',
            '$status',
          ),
        },
      },
      addActionProgressStage,
      addFinalReviewerStage,
      ...addDocOwnersStage,
      {
        $facet: {
          data: dataFacetStages,
          totalRecords: [{ $count: 'count' }],
        },
      },
    ]);

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async getBulkSupportedSteps(
    userId: Types.ObjectId,
    wizardId: string,
  ) {
    const digitalWizard = await this.helperService.findByIdOrThrow(wizardId);
    this.helperService.ensureWizardStageEqualOrGreater(3, digitalWizard.stage);

    const stepsPromise = this.docModel.aggregate<IMinimalFlowStep>([
      {
        $match: {
          wizard: digitalWizard._id,
        },
      },
      {
        $lookup: {
          from: CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
          localField: 'wizard',
          foreignField: '_id',
          as: 'wizardData',
        },
      },
      { $unwind: '$wizardData' },
      {
        $addFields: {
          userAssignedSteps: {
            $filter: {
              input: '$flow.steps',
              as: 'step',
              cond: { $eq: ['$$step.user', userId] },
            },
          },
        },
      },
      { $unwind: '$userAssignedSteps' },
      {
        $addFields: {
          hasTextComponent: {
            $anyElementTrue: {
              $map: {
                input: '$wizardData.doc_template.pages',
                as: 'page',
                in: {
                  $anyElementTrue: {
                    $map: {
                      input: { $ifNull: ['$$page.text_components', []] },
                      as: 'tc',
                      in: {
                        $eq: ['$$tc.step_id', '$userAssignedSteps.step_id'],
                      },
                    },
                  },
                },
              },
            },
          },
          stepDefinition: {
            $arrayElemAt: [
              {
                $filter: {
                  input: '$wizardData.flow.steps',
                  as: 'wizardStep',
                  cond: {
                    $eq: ['$$wizardStep.id', '$userAssignedSteps.step_id'],
                  },
                },
              },
              0,
            ],
          },
        },
      },
      {
        $match: {
          hasTextComponent: false,
        },
      },
      {
        $project: {
          _id: 0,
          step_id: '$userAssignedSteps.step_id',
          step_name: '$stepDefinition.step_name',
        },
      },
      {
        $group: {
          _id: '$step_id',
          step_name: { $first: '$step_name' },
        },
      },
      {
        $project: {
          _id: 0,
          step_id: '$_id',
          step_name: 1,
        },
      },
    ]);

    const isUserFinalReviewerPromise =
      this.docHelperService.isUserFinalReviewer(digitalWizard._id, userId);

    const [steps, isUserFinalReviewer] = await Promise.all([
      stepsPromise,
      isUserFinalReviewerPromise,
    ]);

    const result: IMinimalFlowStep[] = steps;
    if (isUserFinalReviewer) {
      result.push({
        step_id: finalReviewerStep.id,
        step_name: finalReviewerStep.name,
      });
    }
    return result;
  }

  async getReduction(id: string) {
    const wizardDocument = await this.helperService.findByIdOrThrow(id);
    return pickProperties<MongoPlainJsObject<DigitalWizard>, 'title' | '_id'>(
      wizardDocument.toObject(),
      ['title', '_id'],
    );
  }

  async getDocsOfStageThreeWizardExternal({ auth, decrypted }: DeprycatedRequest<ExternalSigningEventTokenPayload>,
    query: BasicPaginationDto) {
    return await this.getDocsOfStageThreeWizard(toObjectId(auth.sub), decrypted.wizardId, query);
  }
}
