import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import {
  ClientSession,
  Connection,
  FilterQuery,
  Model,
  PipelineStage,
  Types,
} from 'mongoose';
import { Doc, DocDocument } from 'src/common/schemas/doc.schema';
import {
  ExternalUser,
  ExternalUserDocument,
} from 'src/common/schemas/external-user.schema';
import {
  InternalUser,
  InternalUserDocument,
} from 'src/common/schemas/internal-user.schema';
import { DigitalWizardHelperService } from 'src/common/services/helpers/digital-wizard-helper.service';
import { ExecuteFlowInstanceDto } from './dto/execute-flow-instance.dto';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import DocHelperService from 'src/common/services/helpers/doc-helper.service';
import { DigitalWizard } from 'src/common/schemas/digital_wizard.schema';
import DocFlow from 'src/common/schemas/doc_flow.schema';
import { DocFlowStep } from 'src/common/schemas/doc_flow_step.schema';
import DocFlowStepStatus from 'src/common/enums/doc-flow-step-status.enum';
import DocFlowStepTextItem from 'src/common/schemas/doc_flow_step_text_item.schema';
import { MongoPlainJsObject } from 'src/common/types/mongoose.types';
import { DocNotFoundException } from 'src/common/exceptions/http/doc.exception';
import {
  BASE_USER_FIELD_SELECTION_V1,
  BASE_USER_FIELD_SELECTION_V2,
  BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
  SIGNER_FIELD_SELECTION_V1,
} from 'src/common/constants/field-selection.constants';
import DocStatus from 'src/common/enums/doc_status.enum';
import { CustomPdfBuilderService } from 'src/common/services/custom-pdf-builder.service';
import CryptoService from 'src/common/services/crypto.service';
import EnvVariableService from 'src/common/services/env-variable.service';
import FilebaseService from 'src/common/services/filebase.service';
import DConfigType from 'src/common/enums/d-config-type.enum';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import {
  DocDresponse,
  HCSMessageForEndorsement,
} from 'src/common/interfaces/doc.interfaces';
import HcsEventsEnum from 'src/common/enums/hcs-events.enum';
import HederaService from 'src/common/services/hedera.service';
import { EndorsementMetadata } from 'src/common/schemas/doc-endorsement-metadata.schema';
import DocQJobType from 'src/common/enums/doc-q-job-type.enum';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import SystemQueueEnum from 'src/common/enums/system.queues.enum';
import {
  CommonDocJobData,
  DocQJob,
  DocQJobData,
  EndorsementJobData,
  ExecuteFlowJobData,
  ManualCompleteJobData,
} from './types/doc.processor.type';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';
import BasicPaginationDto from 'src/common/dtos/basic-pagination.dto';
import {
  CUSTOM_COLLECTION_NAME_DIGITAL_WIZARD,
  CUSTOM_COLLECTION_NAME_DOC_CATEGORY,
} from 'src/common/constants/custom_collection_names.constants';
import { createCaseInsensitiveExactMatchRegex } from 'src/utils/regex.utils';
import {
  AuditTrail,
  AuditTrailAction,
  AuditTrailOwner,
  CustomDocResponse,
  CustomEvmTransaction,
  CustomHcsData,
  IPersistedAuditTrailData,
  ViewDocPayload,
} from './doc.interfaces';
import {
  getDocView,
  getWizardViewForCreator,
  getJobView,
  getTaskView,
  getExternalUserJobsView,
} from 'src/utils/views.utils';
import { TMailerQueueJob } from 'src/common/types/queue.types';
import { TNotificationQueueJob } from 'src/common/interfaces/notification-queue.interfaces';
import {
  ExecuteFlowInstanceMailContext,
  FinalReviewerActionRequiredMailContext,
  IExecStepOnMultipleMailContext,
  IFinalReviewerActionRequiredMailContext,
  INewDocCreatorAckMailV2Context,
  INewDocFlowUsersAckMailV2Context,
  NewDocCreatorAckMailContext,
  NewDocFlowUsersAckMailContext,
  NewDocOwnerMailContext,
} from 'src/common/interfaces/mail-contexts.interface';
import { MailSubjectEnum, MailTemplateEnum } from 'src/common/enums/mails.enum';
import {
  FcmNotificationBody,
  NotificationBody,
} from 'src/common/interfaces/notification.interfaces';
import NotificationQueueJobDataType from 'src/common/enums/notification-queue-job-data-type.enum';
import { UserSessionHelperService } from 'src/common/services/helpers/user-session-helper.service';
import expireIns from 'src/common/constants/expires-ins';
import { StringValue } from 'ms';
import UserSrc from 'src/common/enums/user_src.enum';
import Web3Service from 'src/common/services/web3.service';
import {
  ExpandedFlowStep,
  TCombinedFlowAndFinalReviewSteps,
} from 'src/common/types/digital-wizard-helper.types';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';
import {
  BaseUserReducedV1,
  BaseUserReducedV2,
} from 'src/common/interfaces/base-user-schema.interfaces';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';
import Dconfig from 'src/common/schemas/d-config.schema';
import { OrganizationHelper } from 'src/common/services/helpers/organization.helper';
import EVMConfig from 'src/common/schemas/evm-config.schema';
import DocBackupStatus from 'src/common/enums/doc-backup-status.enum';
import S3Service from 'src/common/services/s3.service';
import { S3Bucket } from 'src/common/enums/s3_bucket.enum';
import ModifyDocsCategoryDto from 'src/common/dtos/modify-docs-category.dto';
import DocCategoryHelperService from 'src/common/services/helpers/doc-category.helper.service';
import { VaultItemType } from 'src/common/enums/vault-item-type.enum';
import DigitalWizardDocTemplate from 'src/common/schemas/digital_wizard_doc_template.schema';
import ExecuteFlowInstanceMultipleDto, {
  ExecuteFlowInstanceExternalMultipleDto,
} from './dto/execute-flow-instance-on-multiple.dto';
import DigitalWizardFlow from 'src/common/schemas/digital_wizard_flow.schema';
import MultipleJobDto from './dto/multiple-job.dto';
import doc from 'pdfkit';
import fi from 'zod/v4/locales/fi.cjs';
import { BadRequestException } from 'src/common/exceptions/http/bad-request.exception';
import { RecordQueueJobService } from 'src/common/services/record-queue-job.service';
import ExecFlowQueueJobDto from 'src/common/dtos/exec-flow-queue-job.dto';
import IExecFlowJob from 'src/common/interfaces/exec-flow-job-interface';
import QueueStatus from 'src/common/enums/queue_status.enum';
import { toObjectId } from 'src/utils/string.utils';
import {
  ExecFlowQueueJob,
  ExecFlowQueueJobDocument,
} from 'src/common/schemas/flow-execute-queue-jobs';
import CONST_FINAL_REVIEWER_STEP_ID from 'src/common/constants/final-reviewer-step.constants';
import finalReviewerStep from 'src/common/constants/final-reviewer-step.constants';
import {
  TExecFlowInstanceMainOutput,
  TExecuteFlowInstanceMainOptions,
} from './types/func-execute-flow-instance-main.type';
import TEndorsementAfterWorksOptions from './types/endorsement-afterworks-options.type';
import ReducedOrganization from 'src/common/interfaces/organization-schema.interfaces';
import { WsGateway } from 'src/ws/ws.gateway';
import WsEventsEnum from 'src/common/enums/ws-events.enum';
import {
  Organization,
  OrganizationDocument,
} from 'src/common/schemas/organization.schema';
import PersistedDConfig from 'src/common/schemas/persisted_d_config.schema';
import PersistedEvmConfig from 'src/common/schemas/persisted-evm-config.schema';
import GetVaultItemsQueryDto from './dto/get-vault-items-query.dto';
import SortingMethod from 'src/common/enums/sorting-method.enum';
import { PublisherService } from 'src/common/services/publisher.service';
import { EventPatterns } from 'src/common/enums/event-patterns.enum';
import IVaultItem from 'src/common/interfaces/vault-item.interface';
import { VaultItem } from 'src/common/schemas/vault-item.schema';
import { DocOwner } from 'src/common/schemas/doc-owner.schema';
import IVaultItems from 'src/common/interfaces/vault-items.interface';
import { DeprycatedRequest } from 'src/common/interfaces/requests.interfaces';
import { ExternalSigningEventTokenPayload } from 'src/common/interfaces/token-payload';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class DocService {
  private endorsementPublicKey: string;
  private endorsementPrivateKey: string;
  private ipfsGatewayURL: string;
  private internalClientAppBaseUrl: string;
  private externalClientAppBaseUrl: string;
  constructor(
    @InjectModel(Doc.name)
    private readonly model: Model<Doc>,
    private readonly digitalWizardHelper: DigitalWizardHelperService,
    private readonly docHelper: DocHelperService,
    private readonly customPdfBuilderService: CustomPdfBuilderService,
    private readonly cryptoService: CryptoService,
    private readonly env: EnvVariableService,
    private readonly filebaseService: FilebaseService,
    private readonly hederaService: HederaService,
    private readonly web3Service: Web3Service,
    private readonly logger: WinstonLoggerService,
    private readonly userSessionHelperService: UserSessionHelperService,
    private readonly organizationHelper: OrganizationHelper,
    private readonly s3Service: S3Service,
    private readonly docCategoryHelperService: DocCategoryHelperService,
    private readonly recordQueueJobService: RecordQueueJobService,
    private readonly wsGateway: WsGateway,
    private readonly publisherService: PublisherService,
    @InjectQueue(SystemQueueEnum.DocQ)
    private readonly docQ: Queue,
    @InjectQueue(SystemQueueEnum.MailerQ) private mailerQ: Queue,
    @InjectQueue(SystemQueueEnum.NotificationQ) private notificationQ: Queue,
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(VaultItem.name)
    private readonly vaultItemModel: Model<VaultItem>,
  ) {
    this.ipfsGatewayURL = this.env.getIpfsGatewayBaseurl();
    this.endorsementPublicKey = this.env.getEndorsementPublicKey();
    this.endorsementPrivateKey = this.env.getEndorsementPrivateKey();
    this.internalClientAppBaseUrl = this.env.getInternalClientAppBaseUrl();
    this.externalClientAppBaseUrl = this.env.getExternalClientAppBaseUrl();
  }

  async sendTestNotification() {
    const intUser = '6878c000b8f3b55e1e4b0eba';
    const extUser = '68b67c71b8f586623ec14cf4';
    const notificationQJobs: TNotificationQueueJob[] = [];
    const notificationBody: NotificationBody = {
      title: 'Test',
      message: 'This is test notification',
      notifier: 'System',
      to: extUser,
    };
    notificationQJobs.push({
      data: {
        body: notificationBody,
        jobType: NotificationQueueJobDataType.EXT_EVENT,
      },
    });

    await this.notificationQ.addBulk(notificationQJobs);
  }

  async getFlowStepIdPopuplated(wizardId: string) {
    const digitalWizard =
      await this.digitalWizardHelper.findByIdOrThrow(wizardId);
    const doc = await this.model
      .findOne({
        wizard: digitalWizard._id,
      })
      .populate([
        {
          path: 'owners.user',
          select: BASE_USER_FIELD_SELECTION_V1,
        },
        {
          path: 'flow.steps.user',
          select: BASE_USER_FIELD_SELECTION_V1,
        },
      ]);
    if (!doc) {
      throw new DocNotFoundException(`doc not found`);
    }
    return doc;
  }

  private getUpdatedDocFlowSteps(
    docFlow: DocFlow,
    shouldAutoCompleteSteps: string[],
    currentStep?: {
      stepId: string;
      textItems: DocFlowStepTextItem[];
    },
  ): DocFlowStep[] {
    const completed_at = new Date();
    const updatedDocFlowSteps: DocFlowStep[] = docFlow.steps.map((step) => {
      if (shouldAutoCompleteSteps.includes(step.step_id)) {
        return {
          ...step,
          user: step.user._id,
          status: DocFlowStepStatus.COMPLETED,
          completed_at,
        };
      }

      if (currentStep && step.step_id === currentStep.stepId) {
        return {
          ...step,
          user: step.user._id,
          status: DocFlowStepStatus.COMPLETED,
          text_items: currentStep.textItems,
          completed_at,
        };
      }

      return {
        ...step,
        user: step.user._id,
      };
    });

    return updatedDocFlowSteps;
  }

  private async getDocForExecution(id: string | Types.ObjectId) {
    return await this.docHelper.findByIdOrThrow(id, [
      {
        path: 'wizard',
        populate: {
          path: 'createdBy',
          select: BASE_USER_FIELD_SELECTION_V1,
        },
      },
      {
        path: 'flow.steps.user',
        select: BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
        populate: {
          path: 'signer',
          select: SIGNER_FIELD_SELECTION_V1,
          strictPopulate: false,
        },
      },
      {
        path: 'flow.final_reviewer.user',
        select: BASE_USER_FIELD_SELECTION_V2,
      },
      {
        path: 'owners.user',
        select: BASE_USER_FIELD_SELECTION_V1,
        strictPopulate: false,
      },
    ]);
  }

  private validateExecuteFlowInstance(
    flowStep: ExpandedFlowStep,
    userId: Types.ObjectId,
    flowSteps: ExpandedFlowStep[],
    forceSequence: boolean,
    docTemplate: DigitalWizardDocTemplate,
    body: ExecuteFlowInstanceDto,
    ignoreSignComponentValidation = false,
  ) {
    // this.docHelper.validateStepAuthority(flowStep, userId);
    this.docHelper.validateStepStatus(flowStep);
    this.docHelper.ensureNotSystemSigner(flowStep);
    this.docHelper.validateExcecutionOrder(flowSteps, forceSequence, flowStep);
    const { expandedTextComponents, expandedSignComponents } =
      this.docHelper.expandDwDocTemplateBasicPageComponents(
        docTemplate,
        flowSteps,
      );
    this.docHelper.validateSignsAndTexts(
      expandedTextComponents,
      expandedSignComponents,
      body,
      userId,
      ignoreSignComponentValidation,
    );
  }

  private validateWizardForExecuteFlow(
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
  ) {
    this.digitalWizardHelper.ensureWizardIsInRequiredStage(
      3,
      digitalWizard.stage,
    );
    const docTemplate = this.digitalWizardHelper.getDocTemplate(digitalWizard);
    const { flow } = digitalWizard;
    return { docTemplate, flow };
  }

  private getExecuteFlowPrerequisites(
    flow: DigitalWizardFlow,
    docFlow: DocFlow,
    body: ExecuteFlowInstanceDto,
  ) {
    // const digitalWizard =
    //   doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    // this.digitalWizardHelper.ensureWizardIsInRequiredStage(
    //   3,
    //   digitalWizard.stage,
    // );
    // const docTemplate = this.digitalWizardHelper.getDocTemplate(digitalWizard);
    // const { flow } = digitalWizard;
    // const { flow: docFlow } = doc;
    const stepId = body.stepId.trim();
    const flowSteps = this.digitalWizardHelper.expandFlowStep(
      flow.steps,
      docFlow.steps,
    );
    const flowStep = this.docHelper.findFlowStepOrThrow(flowSteps, stepId);
    return {
      flow,
      flowSteps,
      flowStep,
      docFlow,
      stepId,
    };
  }

  private async executeFlowInstanceMain(
    docDocument: MongoPlainJsObject<DocDocument>,
    body: ExecuteFlowInstanceDto,
    userId: Types.ObjectId,
    options?: TExecuteFlowInstanceMainOptions,
  ) {
    const doc = docDocument.toObject();
    const { flow: docFlow, wizard } = doc;
    const digitalWizard =
      wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const { docTemplate, flow } =
      this.validateWizardForExecuteFlow(digitalWizard);
    const { flowSteps, flowStep, stepId } = this.getExecuteFlowPrerequisites(
      flow,
      docFlow,
      body,
    );
    const fromJobGroup = Boolean(options?.jobGroupId);
    this.validateExecuteFlowInstance(
      flowStep,
      userId,
      flowSteps,
      flow.force_sequence,
      docTemplate,
      body,
      fromJobGroup,
    );
    const shouldAutoCompleteSteps =
      this.docHelper.identifyShouldAutoCompleteSteps(
        flowSteps,
        flow.force_sequence,
        flowStep,
      );
    const updatedDocFlowSteps = this.getUpdatedDocFlowSteps(
      docFlow,
      shouldAutoCompleteSteps,
      {
        stepId,
        textItems: body.texts,
      },
    );

    docDocument.flow.steps = updatedDocFlowSteps;
    docDocument.markModified('flow.steps');
    await docDocument.save({});

    const isAllStepsCompleted =
      this.docHelper.isAllStepsCompleted(updatedDocFlowSteps);

    const nonOwnerFlowSteps = flowSteps.filter((e) => !e.is_owner);
    const ownerFlowSteps = flowSteps.filter((e) => e.is_owner);

    let havePendingNotifications = false;
    if (isAllStepsCompleted) {
      if (!docFlow.final_reviewer) {
        this.logger.log(
          'all steps completed and no final reviewer, queueing endorsement job',
        );
        this.queueEndorsementJob(
          docDocument._id.toString(),
          userId.toString(),
          {
            jobGroupId: options?.jobGroupId,
          },
        )
          .then(() => {
            this.logger.log('Endorsement job queued');
          })
          .catch((err) => {
            this.logger.error('Failed to queue endorsement job', err);
          });
      } else if (!fromJobGroup) {
        this.queueFinalReviewerActionRequiredMailsAndNotifications(
          docFlow.final_reviewer.user as unknown as BaseUserReducedV2,
          digitalWizard,
          doc._id,
        );
      } else {
        havePendingNotifications = true;
      }
    } else {
      if (!fromJobGroup && nonOwnerFlowSteps.length) {
        this.queueNextExecutableStepMailsAndNotifications(
          nonOwnerFlowSteps,
          flowStep,
          digitalWizard,
          doc._id,
        )
          .then(() => {
            this.logger.log(
              'Next executable non owners step mails/notifications queued',
            );
          })
          .catch((err) => {
            this.logger.error(
              'Failed to queue next executable non owners step mails/notifications',
              err,
            );
          });
      } else {
        havePendingNotifications = true;
      }
      this.queueNextExecutableStepMailsAndNotifications(
        ownerFlowSteps,
        flowStep,
        digitalWizard,
        doc._id,
      )
        .then(() => {
          this.logger.log(
            'Next executable owners step mails/notifications queued',
          );
        })
        .catch((err) => {
          this.logger.error(
            'Failed to queue next executable owners step mails/notifications',
            err,
          );
        });
    }

    docDocument.depopulate('wizard');

    return { docDocument, havePendingNotifications };
  }

  async executeFlowInstance(
    userId: Types.ObjectId,
    id: string,
    body: ExecuteFlowInstanceDto,
  ) {
    const docDocument = await this.getDocForExecution(id);
    return this.executeFlowInstanceMain(docDocument, body, userId);
  }

  private async queueNextExecutableStepMailsAndNotifications(
    expandedFlowSteps: ExpandedFlowStep[],
    currentFlowStep: ExpandedFlowStep,
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
    docId: Types.ObjectId | string,
  ) {
    if (!expandedFlowSteps.length) return;
    const flow = digitalWizard.flow;
    const nextExecutableSteps = this.docHelper.getNextExecutableSteps(
      expandedFlowSteps,
      currentFlowStep.id,
      flow.force_sequence,
    );
    if (!nextExecutableSteps.length) return;

    const view = getTaskView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
      docId,
    );
    const notificationTitle = 'New Notification';

    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (
      to: string,
      recipient: string,
      stepName: string,
      href: string,
    ) => {
      const context: ExecuteFlowInstanceMailContext = {
        title: MailSubjectEnum.WIZARD_ACTION_REQUIRED,
        recipient,
        stepName,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.WIZARD_ACTION_REQUIRED,
          template: MailTemplateEnum.WIZARD_ACTION_REQUIRED,
          to,
        },
      });
    };

    const pushNotificationJob = (
      to: any,
      message: string,
      jobType: NotificationQueueJobDataType,
      redirect: string = view,
    ) => {
      const notificationBody: NotificationBody = {
        title: notificationTitle,
        message,
        notifier: 'System',
        to,
        view: redirect,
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
    for (const flow of nextExecutableSteps) {
      const isInternal = flow.src === UserSrc.INTERNAL;
      const user = flow.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      if (flow.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : this.buildExternalSigningRedirection(extRef, digitalWizard._id)}`;
        pushMailJob(user.email, user.firstName, flow.step_name, href);
      }

      if (flow.notifications_enabled) {
        const message = `It's your turn to complete the ${flow.step_name} step of ${digitalWizard.title}.`;
        isInternal
          ? pushNotificationJob(
              user._id,
              message,
              NotificationQueueJobDataType.STORE,
            )
          : pushNotificationJob(
              extRef,
              message,
              NotificationQueueJobDataType.EXT_EVENT,
              this.buildExternalSigningRedirection(extRef, digitalWizard._id),
            );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }

    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  private async queueFinalReviewerActionRequiredMailsAndNotifications(
    finalReviewerUser: BaseUserReducedV2,
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
    docId: Types.ObjectId | string,
  ) {
    const finalReviewerSlot = digitalWizard.flow?.final_reviewer || null;

    if (!finalReviewerSlot) {
      this.logger.warn(
        'Final reviewer not found and could not send mails/ notifications',
      );
      return;
    }

    const view = getTaskView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
      docId,
    );

    const promises: Promise<any>[] = [];
    if (finalReviewerUser?.email && finalReviewerSlot.mails_enabled) {
      const context: FinalReviewerActionRequiredMailContext = {
        title: MailSubjectEnum.FINAL_REVIEWER_ACTION_REQUIRED,
        recipient: `${finalReviewerUser.firstName} ${finalReviewerUser.lastName}`,
        wizardTitle: digitalWizard.title,
        href: `${this.internalClientAppBaseUrl}${view}`,
        sender: 'Test Sender',
      };

      const mailerQJobData: TMailerQueueJob['data'] = {
        to: finalReviewerUser.email,
        subject: MailSubjectEnum.FINAL_REVIEWER_ACTION_REQUIRED,
        template: MailTemplateEnum.FINAL_REVIEWER_ACTION_REQUIRED,
        context,
      };

      promises.push(this.mailerQ.add(mailerQJobData));
    }

    if (finalReviewerSlot.notifications_enabled) {
      const notificationQJobs: TNotificationQueueJob[] = [];
      const notificationTitle = 'New Notification';
      const message = `The workflow ${digitalWizard.title} contains document(s) that require your final review.`;

      const notificationBody: NotificationBody = {
        title: notificationTitle,
        message,
        notifier: 'System',
        to: finalReviewerUser._id,
        view,
      };

      notificationQJobs.push({
        data: {
          body: notificationBody,
          jobType: NotificationQueueJobDataType.STORE,
        },
      });

      const sessions =
        await this.userSessionHelperService.getFCMsupportedSessions(
          finalReviewerUser._id,
          expireIns.interanalUserSession as StringValue,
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

      promises.push(this.notificationQ.addBulk(notificationQJobs));
    }

    await Promise.all(promises);
  }

  private validateAndGetPrereisitesForCompleteManually(
    doc: MongoPlainJsObject<Doc>,
    userId: Types.ObjectId,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    this.digitalWizardHelper.ensureWizardIsInRequiredStage(
      3,
      digitalWizard.stage,
    );
    const { flow } = digitalWizard;
    const flowFinalReviewer =
      this.digitalWizardHelper.ensureFinalReviewerExists(flow);
    const docFlowFinalReviewer = this.docHelper.ensureFinalReviewerExists(
      doc.flow,
    );
    this.docHelper.validateFinalReviewerStatus(docFlowFinalReviewer);
    const { flow: docFlow } = doc;
    const expandedFinalReviewer = this.docHelper.expandFinalReviewer(
      flowFinalReviewer,
      docFlowFinalReviewer,
    );
    this.docHelper.validateFinalSignAuthority(userId, expandedFinalReviewer);
    const flowSteps = this.digitalWizardHelper.expandFlowStep(
      flow.steps,
      docFlow.steps,
    );
    const autoCompleteSteps =
      this.docHelper.ensureManualStepsCompletedAndGetAutoCompleteSteps(
        flowSteps,
      );
    return { autoCompleteSteps, docFlow, docFlowFinalReviewer };
  }

  private async completManuallyMain(
    docDocument: DocDocument,
    userId: Types.ObjectId,
    options?: TExecuteFlowInstanceMainOptions,
  ) {
    const doc = docDocument.toObject();
    const { autoCompleteSteps, docFlow, docFlowFinalReviewer } =
      this.validateAndGetPrereisitesForCompleteManually(doc, userId);
    let updatedDocFlowSteps: DocFlowStep[] | undefined;

    if (autoCompleteSteps.length) {
      updatedDocFlowSteps = this.getUpdatedDocFlowSteps(
        docFlow,
        autoCompleteSteps,
      );
    }
    const upDocFlow: DocFlow = docDocument.flow;
    upDocFlow.final_reviewer = {
      user: docFlowFinalReviewer.user._id,
      status: DocFlowStepStatus.COMPLETED,
      completed_at: new Date(),
    };
    if (updatedDocFlowSteps && updatedDocFlowSteps.length) {
      upDocFlow.steps = updatedDocFlowSteps;
    }
    docDocument.flow = upDocFlow;
    await docDocument.save();
    await this.queueEndorsementJob(doc._id.toString(), userId.toString(), {
      jobGroupId: options?.jobGroupId,
    });
    docDocument.depopulate('wizard');
    return docDocument;
  }

  async completeManually(req: RbacUserAuthRequest, id: string) {
    const docDocument = await this.getDocForExecution(id);
    return this.completManuallyMain(docDocument, req.user._id);
  }

  private encryptAndHashBuffer(buffer: Buffer, publicKey: string) {
    const bufferHash = this.cryptoService.hashBuffer(buffer);
    const { bufferEnc, encPass, salt, iv } = this.cryptoService.encryptFile(
      buffer,
      publicKey,
    );
    return { bufferHash, bufferEnc, encPass, salt, iv };
  }

  async handleHcsEndorsement(
    idBinaryAddr: string,
    orgIdBinaryAddr: string,
    holderBinaryAddr: string,
    bufferHash: string,
    fileUrl: string,
    topicId: string,
    auditLogFileUrl: string,
  ) {
    const messageObj: HCSMessageForEndorsement = {
      id: idBinaryAddr,
      organization: orgIdBinaryAddr,
      orgHolder: holderBinaryAddr,
      sha256: bufferHash,
      fileUrl,
      event: HcsEventsEnum.ADD_DOCUMENT,
      auditLogFileUrl,
    };

    const strMsg = JSON.stringify(messageObj);
    const messageTxId = await this.hederaService.submitMessage(topicId, strMsg);
    return messageTxId;
  }

  async handleSmartContractEndorsement(
    orgIdBinaryAddr: string,
    idBinaryAddr: string,
    holderBinaryAddr: string,
    bufferHash: string,
    fileUrl: string,
    keystore?: string,
    networkId?: number,
  ) {
    if (!keystore) throw new Error('keystore required');

    if (!networkId) throw new Error('networkId required');

    const receipt = await this.web3Service.addDocumentV2(
      orgIdBinaryAddr,
      idBinaryAddr,
      holderBinaryAddr,
      bufferHash,
      fileUrl,
      keystore,
      networkId,
    );
    return receipt.transactionHash.toString();
  }

  private getKeystore(evmConfig: EVMConfig, walletIndex: number) {
    return evmConfig.wallets[walletIndex].keystore;
  }

  async executeEndorsementJob(jobData: EndorsementJobData) {
    const docDocument = await this.getDocForExecution(jobData.docId);
    const options: TEndorsementAfterWorksOptions = {
      jobGroupId: jobData.options?.jobGroupId,
    };
    this.endorse(docDocument.toObject(), jobData.options)
      .then(({ doc }) => {
        this.logger.log(`endorse: Document: ${doc._id} endorsed successfully`);
        options.doc = doc;
      })
      .catch((err) => {
        this.logger.error(
          `endorse: Failed to endorse document: ${docDocument._id} error : ${err}`,
        );
      })
      .finally(() => {
        this.handleEndorsementAfterWorks(jobData, options);
      });
  }

  ensureWalletExists(dConfig: Dconfig, walletIndex?: number) {
    if (dConfig.type === DConfigType.SMART_CONTRACT) {
      if (!walletIndex && walletIndex !== 0) {
        throw new InternalErrorException('Wallet index is required');
      }

      if (!dConfig.evmConfig?.wallets?.[walletIndex]) {
        throw new InternalErrorException('Wallets array index out of bounds');
      }
    }
  }

  async handleEndorsementAfterWorks(
    jobData: EndorsementJobData,
    options: TEndorsementAfterWorksOptions,
  ) {
    this.emitTaskUpdateSocketEvent(jobData.userId, jobData.docId);
    if (!options?.jobGroupId) {
      if (!options?.doc) {
        this.logger.warn(
          'handleEndorsementAfterWorks: failed endorsement detected, could not proceed further. (single job)',
        );
        return;
      }
      this.logger.log('e-doc single job, sending notifications...');
      this.queueNewDocCreatorAckMailsAndNotifications(options.doc)
        .then(() => {
          this.logger.log(
            'queueNewDocCreatorAckMailsAndNotifications: New doc creator ack mails/notifications queued',
          );
        })
        .catch((err) => {
          this.logger.error(
            'queueNewDocCreatorAckMailsAndNotifications: Failed to queue new doc creator ack mails/notifications',
            err,
          );
        });

      this.queueNewDocFlowUsersAckMailsAndNotifications(options.doc)
        .then(() => {
          this.logger.log(
            'queueNewDocFlowUsersAckMailsAndNotifications: New doc flow users ack mails/notifications queued',
          );
        })
        .catch((err) => {
          this.logger.error(
            'queueNewDocFlowUsersAckMailsAndNotifications: Failed to queue new doc flow users ack mails/notifications',
            err,
          );
        });
    } else {
      const upJobGroup =
        await this.recordQueueJobService.increaseEndorsementJobByOne(
          toObjectId(options.jobGroupId),
          Boolean(options?.doc),
        );
      if (!upJobGroup) {
        this.logger.error(
          `handleEndorsementAfterWorks: Job group with id ${options.jobGroupId} not found, could not proceeds further.`,
        );
        return;
      }
      if (!options?.doc) {
        this.logger.warn(
          'handleEndorsementAfterWorks: failed endorsement detected, could not proceed further. (job group exists)',
        );
        return;
      }

      this.queueNewDocFlowUsersAckMailsAndNotifications(options.doc, true)
        .then(() => {
          this.logger.log(
            'queueNewDocFlowUsersAckMailsAndNotifications: New doc flow users ack mails/notifications queued (ownersOnly)',
          );
        })
        .catch((err) => {
          this.logger.error(
            'queueNewDocFlowUsersAckMailsAndNotifications: Failed to queue new doc flow users ack mails/notifications',
            err,
          );
        });

      if (!this.recordQueueJobService.isFinishedEndorsementJob(upJobGroup)) {
        this.logger.log(
          'handleEndorsementAfterWorks: all endorsement jobs are not finished yet. skipping notifications',
        );
        return;
      }

      this.queueNewDocCreatorAckMailsAndNotificationsV2(
        options.doc,
        upJobGroup.succeeded_endorsements,
      )
        .then(() => {
          this.logger.log(
            'queueNewDocCreatorAckMailsAndNotificationsV2: New doc creator ack mails/notifications queued',
          );
        })
        .catch((err) => {
          this.logger.error(
            'queueNewDocCreatorAckMailsAndNotificationsV2: Failed to queue new doc creator ack mails/notifications',
            err,
          );
        });

      this.queueNewDocFlowUsersAckMailsAndNotificationsV2(
        options.doc,
        upJobGroup.succeeded_endorsements,
      )
        .then(() => {
          this.logger.log(
            'queueNewDocFlowUsersAckMailsAndNotificationsV2: New doc flow users ack mails/notifications queued',
          );
        })
        .catch((err) => {
          this.logger.error(
            'queueNewDocFlowUsersAckMailsAndNotificationsV2: Failed to queue new doc flow users ack mails/notifications',
            err,
          );
        });
    }
  }

  async endorse(doc: MongoPlainJsObject<Doc>, options?: EndorseOptions) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    this.docHelper.ensureAllStepsCompleted(doc.flow.steps);
    this.docHelper.ensureStatusInRequiredStatus(doc, DocStatus.INITIATED);
    const org = await this.organizationHelper.findFirstOrThrow();
    const { dConfig } = org;
    this.organizationHelper.validateEvmConfig(dConfig);
    this.ensureWalletExists(dConfig, options?.walletIndex);
    this.digitalWizardHelper.enusureTopicIdExistsIfRequired(
      digitalWizard,
      dConfig.type as DConfigType,
    );
    const docTemplate = this.digitalWizardHelper.getDocTemplate(digitalWizard);
    const pdfBuilderOptions = await this.docHelper.getPdfBuilderOptions(
      docTemplate,
      doc,
    );
    const buffer =
      await this.customPdfBuilderService.buildPdfV2(pdfBuilderOptions);
    const { bufferHash, bufferEnc, encPass, salt, iv } =
      this.encryptAndHashBuffer(buffer, this.endorsementPublicKey);
    const docId = doc._id.toString();
    const fileKey = `${docId}.pdf`;
    const endorsedAt = new Date();
    const persistedAuditData = this.preparePersistedAuditTrailData(
      doc,
      org,
      endorsedAt,
    );
    const auditLogFileKey = `${docId}-audit-log.txt`;
    const stringifiedAuditLog = JSON.stringify(persistedAuditData);
    const [cid, auditLogCid] = await Promise.all([
      this.filebaseService.uploadFile(fileKey, bufferEnc),
      this.filebaseService.uploadFile(auditLogFileKey, stringifiedAuditLog),
    ]);

    const owners = doc.owners.map((owner) => owner.user.toString()).join(',');

    const idBinaryAddr = this.cryptoService.getBinaryAddress(docId);
    const orgIdBinaryAddr = this.cryptoService.getBinaryAddress(
      org._id.toString(),
    );
    const holderIdBinaryAddr = this.cryptoService.getBinaryAddress(owners);
    const fileUrl = `${this.ipfsGatewayURL}/${cid}`;
    const auditLogFileUrl = `${this.ipfsGatewayURL}/${auditLogCid}`;

    const persistedDConfig: PersistedDConfig = {
      type: dConfig.type,
      ...(dConfig?.evmConfig
        ? {
            evmConfig: {
              network: dConfig.evmConfig.network,
            },
          }
        : {}),
    };

    const endorsementMetadata: EndorsementMetadata = {
      sha256: bufferHash,
      encPass,
      salt,
      iv,
      cid,
      fileUrl,
      endorsedAt,
      auditLogFileUrl,
      dConfig: persistedDConfig,
      org: org._id,
    };

    if (dConfig.type === DConfigType.SMART_CONTRACT) {
      const evmConfig = dConfig.evmConfig as EVMConfig;
      const walletIndex = options?.walletIndex as number;
      const keystore = this.getKeystore(evmConfig, walletIndex);
      //TODO: need to add auditLogFileUrl after smart contract modification
      const txHash = await this.handleSmartContractEndorsement(
        orgIdBinaryAddr,
        idBinaryAddr,
        holderIdBinaryAddr,
        bufferHash,
        fileUrl,
        keystore,
        evmConfig.network,
      );
      endorsementMetadata.txHash = txHash;
    } else {
      endorsementMetadata.messageTxId = await this.handleHcsEndorsement(
        idBinaryAddr,
        orgIdBinaryAddr,
        holderIdBinaryAddr,
        bufferHash,
        fileUrl,
        digitalWizard.topicId as string,
        auditLogFileUrl,
      );
    }

    const toVaultItem = (owner: DocOwner): IVaultItem => ({
      ...endorsementMetadata,
      int_ref: doc._id,
      title: digitalWizard.title,
      owner: this.docHelper.transformDocOwnerToVaultItemOwners(owner),
    });

    const internalVaultItems = this.docHelper
      .filterDocOwnersOwnersByPath(doc.owners, InternalUser.name)
      .map(toVaultItem);

    const externalVaultItems = this.docHelper
      .filterDocOwnersOwnersByPath(doc.owners, ExternalUser.name)
      .map(toVaultItem);

    if (externalVaultItems.length) {
      await this.publisherService.callRpc<any, IVaultItems>(
        EventPatterns.VAULT_ITEM_ADD,
        { items: externalVaultItems },
      );
    }

    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      if (internalVaultItems.length) {
        await this.vaultItemModel.create(internalVaultItems, { session });
      }
      const updatedDoc = await this.model.findByIdAndUpdate(
        doc._id,
        {
          $set: {
            endorsement_metadata: endorsementMetadata,
            status: DocStatus.ENDORSED_PUBLIC,
          },
        },
        { new: true, session },
      );
      if (!updatedDoc) throw new InternalErrorException('doc update failed');
      await session.commitTransaction();
    } catch (err) {
      await session.abortTransaction();
      this.logger.error('Failed to create vault item', err);
      throw err;
    } finally {
      await session.endSession();
    }

    this.buildAncQueueEndorsementMailsAndNotifications(doc)
      .then(() => {
        this.logger.log('Endorsement mails/notifications queued');
      })
      .catch((err) => {
        this.logger.error(
          'Failed to queue endorsement mails/notifications',
          err,
        );
      });

    // this.queueNewDocCreatorAckMailsAndNotifications(doc)
    //   .then(() => {
    //     this.logger.log('New doc creator ack mails/notifications queued');
    //   })
    //   .catch((err) => {
    //     this.logger.error(
    //       'Failed to queue new doc creator ack mails/notifications',
    //       err,
    //     );
    //   });

    // this.queueNewDocFlowUsersAckMailsAndNotifications(doc)
    //   .then(() => {
    //     this.logger.log('New doc flow users ack mails/notifications queued');
    //   })
    //   .catch((err) => {
    //     this.logger.error(
    //       'Failed to queue new doc flow users ack mails/notifications',
    //       err,
    //     );
    //   });

    this.queueBackupJob(docId)
      .then(() => {
        this.logger.log('Backup job queued');
      })
      .catch((err) => {
        this.logger.error('Failed to queue backup job', err);
      });

    return { doc };
  }

  async queueEndorsementJob(
    docId: string,
    userId: string,
    options?: EndorseOptions,
  ) {
    const jobData: DocQJobData<EndorsementJobData> = {
      docId,
      userId,
      type: DocQJobType.ENDORSEMENT,
      options,
    };
    await this.docQ.add(jobData);
  }

  private async getDocCategoryFilter(
    userId: Types.ObjectId,
    query: GetVaultItemsQueryDto,
    category?: Types.ObjectId,
  ) {
    const { skip, limit, search, sortField, sortMethod } = query;

    const pipeline: PipelineStage[] = [
      {
        $match: {
          status: DocStatus.ENDORSED_PUBLIC,
          'owners.user': userId,
          category: category || { $exists: false },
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
        $unwind: '$wizardData',
      },
    ];

    if (search) {
      pipeline.push({
        $match: {
          'wizardData.title': {
            $regex: createCaseInsensitiveExactMatchRegex(search),
          },
        },
      });
    }

    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        id: '$_id',
        title: '$wizardData.title',
        addedAt: '$endorsement_metadata.endorsedAt',
        updatedAt: '$updatedAt',
        fileUrl: '$endorsement_metadata.fileUrl',
        _id: 0,
      },
    };
    let customSort: Record<string, 1 | -1> | undefined = undefined;
    if (sortMethod && sortField) {
      customSort = {
        [sortField]: sortMethod === SortingMethod.ASC ? 1 : -1,
      };
    }

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        ...(customSort || { sortPriority: 1, addedAt: -1 }),
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];
    if (skip) dataFacetStages.push({ $skip: skip });
    if (limit) dataFacetStages.push({ $limit: limit });

    pipeline.push({
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    });

    const result = await this.model
      .aggregate<CustomDocResponse>(pipeline)
      .exec();

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async getDocs(req: RbacUserAuthRequest, query: BasicPaginationDto) {
    return this.getDocCategoryFilter(req.user._id, query);
  }

  async getDocsByCategory(
    req: RbacUserAuthRequest,
    query: GetVaultItemsQueryDto,
    category: string,
  ) {
    const categoryId = new Types.ObjectId(category);
    return this.getDocCategoryFilter(req.user._id, query, categoryId);
  }

  private preparePersistedAuditTrailData(
    doc: MongoPlainJsObject<Doc>,
    org: OrganizationDocument,
    endorsedAt: Date,
  ): IPersistedAuditTrailData {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const expandedFlowSteps = this.digitalWizardHelper.expandFlowStep(
      digitalWizard.flow.steps,
      doc.flow.steps,
    );

    const expandedOwners = this.docHelper.expandOwners(
      doc.owners,
      digitalWizard.ownership_configuration.slots,
    );

    const owners: AuditTrailOwner[] =
      this.docHelper.convertExpandedOwnersToAuditTrailOwners(expandedOwners);

    const actions: AuditTrailAction[] =
      this.docHelper.convertDocFlowStepsToAuditTrailActions(expandedFlowSteps);

    const issueAuthority: ReducedOrganization =
      this.organizationHelper.convertToAuditTrailIssueAuthority(org);

    return {
      title: digitalWizard.title,
      issueAuthority,
      actions,
      owners,
      endorsedAt,
    };
  }

  private async getPersistedAuditData(cid: string) {
    const data = await this.filebaseService.getText(cid);
    return JSON.parse(data) as IPersistedAuditTrailData;
  }

  async getDoc(req: RbacUserAuthRequest, id: string) {
    const docDocument = await this.getDocForExecution(id);
    const doc = docDocument.toObject();

    this.docHelper.ensureDocOwnerShouldBeUser(doc, req.user._id);
    this.docHelper.ensureStatusInRequiredStatus(doc, DocStatus.ENDORSED_PUBLIC);

    const endorsementMetadata =
      this.docHelper.ensureEndorsementMetadataExists(doc);

    let docCidAndHash: DocDresponse;
    let dData: CustomHcsData | CustomEvmTransaction;
    let persistedAuditData: IPersistedAuditTrailData | undefined;

    // Helper function for audit data
    const fetchPersistedAuditData = async (cid?: string) =>
      cid ? await this.getPersistedAuditData(cid) : undefined;

    if (endorsementMetadata.dConfig.type === DConfigType.SMART_CONTRACT) {
      const { network } = endorsementMetadata.dConfig
        .evmConfig as PersistedEvmConfig;
      [docCidAndHash, dData] = await Promise.all([
        this.docHelper.getDocDresponseForSmartContract(
          endorsementMetadata.org,
          doc._id,
          network,
        ),
        this.web3Service.getTransaction(
          endorsementMetadata.txHash as string,
          network,
        ),
      ]);
      // TODO: No audit log for smart contract
      persistedAuditData = undefined;
    } else {
      const messageTxId =
        this.docHelper.ensureMessageTxIdExists(endorsementMetadata);
      docCidAndHash =
        await this.docHelper.getDocDresponseForConsensus(messageTxId);
      dData = { messageTxId };
      persistedAuditData = await fetchPersistedAuditData(
        docCidAndHash.auditLogCid,
      );
    }

    const buffer = await this.docHelper.getPublicDocumentBuffer(
      docCidAndHash.cid,
      endorsementMetadata,
      this.endorsementPrivateKey,
    );

    const verificationMetadata = this.docHelper.getVerificationMetadata(
      buffer,
      docCidAndHash.sha256,
    );

    let auditTrail: AuditTrail | undefined = persistedAuditData
      ? {
          ...persistedAuditData,
          dDataType: endorsementMetadata.dConfig.type as DConfigType,
          dData,
        }
      : undefined;

    const payload: ViewDocPayload = {
      id: doc._id,
      verificationMetadata,
      auditTrail,
    };

    return { payload, buffer };
  }

  private async buildAncQueueEndorsementMailsAndNotifications(
    doc: MongoPlainJsObject<Doc>,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const expandedOwners = this.docHelper.expandOwners(
      doc.owners,
      digitalWizard.ownership_configuration.slots,
    );
    if (!expandedOwners.length) return;

    //TODO: get from company profile
    const companyName = 'ABC Company';
    const notificationTitle = 'New Notification';
    const view = getDocView(doc._id);

    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (
      to: string,
      recipient: string,
      companyName: string,
      href: string,
    ) => {
      const context: NewDocOwnerMailContext = {
        title: MailSubjectEnum.NEW_DOC_OWNER_ACK,
        recipient,
        companyName,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.NEW_DOC_OWNER_ACK,
          template: MailTemplateEnum.NEW_DOC_OWNER_ACK,
          to,
        },
      });
    };

    const pushNotificationJob = (
      to: any,
      message: string,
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

    for (const owner of expandedOwners) {
      const isInternal = owner.src === UserSrc.INTERNAL;
      const user = owner.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      if (owner.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : this.externalClientAppBaseUrl}${view}`;
        pushMailJob(user.email, user.firstName, companyName, href);
      }

      if (owner.notifications_enabled) {
        const message = `${companyName} has issued a document for your under ${digitalWizard.title}.`;
        isInternal
          ? pushNotificationJob(
              user._id,
              message,
              NotificationQueueJobDataType.STORE,
            )
          : pushNotificationJob(
              extRef,
              message,
              NotificationQueueJobDataType.EXT_EVENT,
            );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }

    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  private async queueNewDocCreatorAckMailsAndNotifications(
    doc: MongoPlainJsObject<Doc>,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const creator =
      digitalWizard.createdBy as unknown as MongoPlainJsObject<BaseUserReducedV1>;
    const view = getWizardViewForCreator(digitalWizard._id);
    const context: NewDocCreatorAckMailContext = {
      title: MailSubjectEnum.NEW_DOC_CREATOR_ACK,
      recipient: `${creator.firstName} ${creator.lastName}`,
      wizardTitle: digitalWizard.title,
      href: `${this.internalClientAppBaseUrl}${view}`,
      sender: 'Test Sender',
    };

    const mailerQJobData: TMailerQueueJob['data'] = {
      to: creator.email,
      subject: MailSubjectEnum.NEW_DOC_CREATOR_ACK,
      template: MailTemplateEnum.NEW_DOC_CREATOR_ACK,
      context,
    };

    const notificationQJobs: TNotificationQueueJob[] = [];

    const notificationTitle = 'New Notification';
    const message = `A new document has been issued through the workflow (${digitalWizard.title}) that you've started.`;

    const notificationBody: NotificationBody = {
      title: notificationTitle,
      message,
      notifier: 'System',
      to: creator._id,
      view,
    };

    notificationQJobs.push({
      data: {
        body: notificationBody,
        jobType: NotificationQueueJobDataType.STORE,
      },
    });

    const sessions =
      await this.userSessionHelperService.getFCMsupportedSessions(
        creator._id,
        expireIns.interanalUserSession as StringValue,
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

    await this.notificationQ.addBulk(notificationQJobs);
    await this.mailerQ.add(mailerQJobData);
  }

  async testBuildAncQueueEndorsementMailsAndNotifications(docId: string) {
    const doc = await this.getDocForExecution(docId);
    await this.buildAncQueueEndorsementMailsAndNotifications(doc.toObject());
  }

  private async queueNewDocFlowUsersAckMailsAndNotifications(
    doc: MongoPlainJsObject<Doc>,
    ownersOnly = false,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const { flow: docFlow } = doc;
    const { flow } = digitalWizard;
    const expandedFlowSteps = this.digitalWizardHelper.expandFlowStep(
      flow.steps,
      docFlow.steps,
    );
    const notifirebleFlowSteps: TCombinedFlowAndFinalReviewSteps[] =
      expandedFlowSteps.filter((flow) => {
        const typeMatch = [
          DigitalWizardFlowStepType.REVIEWER,
          DigitalWizardFlowStepType.SIGNER,
        ].includes(flow.type as DigitalWizardFlowStepType);

        if (ownersOnly) {
          return typeMatch && flow.is_owner;
        }
        return typeMatch;
      });
    if (doc.flow.final_reviewer && flow.final_reviewer && !ownersOnly) {
      const expandedFinalReviewStep = this.docHelper.expandFinalReviewer(
        flow.final_reviewer,
        doc.flow.final_reviewer,
      );
      notifirebleFlowSteps.push(expandedFinalReviewStep);
    }

    if (!notifirebleFlowSteps.length) return;

    const view = getTaskView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
      doc._id,
    );
    const notificationTitle = 'New Notification';

    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (to: string, recipient: string, href: string) => {
      const context: NewDocFlowUsersAckMailContext = {
        title: MailSubjectEnum.NEW_DOC_FLOW_USERS_ACK,
        recipient,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.NEW_DOC_FLOW_USERS_ACK,
          template: MailTemplateEnum.NEW_DOC_FLOW_USERS_ACK,
          to,
        },
      });
    };

    const pushNotificationJob = (
      to: any,
      message: string,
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
    for (const flow of notifirebleFlowSteps) {
      const isInternal = flow.src === UserSrc.INTERNAL;
      const user = flow.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      if (flow.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : this.externalClientAppBaseUrl}${view}`;
        pushMailJob(user.email, user.firstName, href);
      }

      if (flow.notifications_enabled) {
        const message = `A new document has been issued through the workflow (${digitalWizard.title}) that you've involed.`;
        isInternal
          ? pushNotificationJob(
              user._id,
              message,
              NotificationQueueJobDataType.STORE,
            )
          : pushNotificationJob(
              extRef,
              message,
              NotificationQueueJobDataType.EXT_EVENT,
            );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }

    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  async backup(docId: string) {
    const doc = await this.getDocForExecution(docId);
    if (doc.backup?.status === DocBackupStatus.READY) return;
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const docTemplate = this.digitalWizardHelper.getDocTemplate(digitalWizard);
    const pdfBuilderOptions = await this.docHelper.getPdfBuilderOptions(
      docTemplate,
      doc,
    );
    const buffer =
      await this.customPdfBuilderService.buildPdfV2(pdfBuilderOptions);
    const fileKey = this.docHelper.getBackupFileKey(doc._id);
    await this.s3Service.uploadSingle(fileKey, buffer, S3Bucket.PRIVATE);

    doc.backup = {
      fileKey,
      status: DocBackupStatus.READY,
    };

    await doc.save();
  }

  private async queueBackupJob(docId: string) {
    const jobData: DocQJobData<CommonDocJobData> = {
      docId,
      type: DocQJobType.BACKUP,
    };
    await this.docQ.add(jobData);
  }

  async viewFromCopy(docId: string) {
    const doc = await this.getDocForExecution(docId);
    const { backup } = doc;
    let buffer: Buffer;
    if (backup?.status === DocBackupStatus.READY) {
      this.logger.log('Backup file found');
      buffer = await this.s3Service.getFileBuffer(
        backup.fileKey as string,
        S3Bucket.PRIVATE,
      );
    } else {
      this.logger.log('Backup file not found, building pdf from scratch');
      const digitalWizard =
        doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
      const docTemplate =
        this.digitalWizardHelper.getDocTemplate(digitalWizard);
      const pdfBuilderOptions = await this.docHelper.getPdfBuilderOptions(
        docTemplate,
        doc,
      );
      buffer = await this.customPdfBuilderService.buildPdfV2(pdfBuilderOptions);
      if (doc.status === DocStatus.ENDORSED_PUBLIC) {
        this.logger.log('Document is already endorsed, queuing backup job');
        this.backup(docId)
          .then(() => {
            this.logger.log('Backup job queued');
          })
          .catch((err) => {
            this.logger.error('Failed to queue backup job', err);
          });
      }
    }
    return buffer;
  }

  async modifyDocsCategory(
    req: RbacUserAuthRequest,
    body: ModifyDocsCategoryDto,
  ) {
    const docCategory = await this.docCategoryHelperService.findByIdOrThrow(
      body.categoryId,
    );
    this.docCategoryHelperService.ensureCreatedBy(docCategory, req.user._id);
    const $in = body.docs.map((doc) => new Types.ObjectId(doc));
    const updateWriteOpResult = await this.model.updateMany(
      { _id: { $in }, 'owners.user': req.user._id },
      { $set: { category: docCategory._id } },
    );

    this.logger.log(
      `Found ${updateWriteOpResult.matchedCount} docs and modified ${updateWriteOpResult.modifiedCount} no of docs category to ${docCategory.name}`,
    );

    return true;
  }

  async getVaultItems(req: RbacUserAuthRequest, query: GetVaultItemsQueryDto) {
    const userId = req.user._id;
    const { skip, limit, search, sortMethod, sortField } = query;

    const pipeline: PipelineStage[] = [
      {
        $match: {
          status: DocStatus.ENDORSED_PUBLIC,
          'owners.user': userId,
          category: { $exists: false },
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
        $unwind: '$wizardData',
      },
      {
        $unionWith: {
          coll: CUSTOM_COLLECTION_NAME_DOC_CATEGORY,
          pipeline: [
            {
              $match: {
                createdBy: userId,
              },
            },
            {
              $project: {
                name: '$name',
                addedAt: '$createdAt',
                updatedAt: '$updatedAt',
                type: VaultItemType.FOLDER,
              },
            },
          ],
        },
      },
    ];

    if (search) {
      const $regex = createCaseInsensitiveExactMatchRegex(search);
      pipeline.push({
        $match: {
          $or: [
            {
              'wizardData.title': {
                $regex,
              },
            },
            {
              name: {
                $regex,
              },
            },
          ],
        },
      });
    }

    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        _id: 0,
        id: '$_id',
        title: '$wizardData.title',
        fileUrl: '$endorsement_metadata.fileUrl',
        name: 1,
        updatedAt: 1,
        addedAt: {
          $cond: [
            { $ifNull: ['$wizardData', false] },
            '$endorsement_metadata.endorsedAt',
            '$addedAt',
          ],
        },
        type: {
          $cond: [
            { $ifNull: ['$wizardData', false] },
            VaultItemType.DOC,
            '$type',
          ],
        },
        sortPriority: {
          $cond: [
            {
              $eq: [
                {
                  $cond: [
                    { $ifNull: ['$wizardData', false] },
                    VaultItemType.DOC,
                    '$type',
                  ],
                },
                VaultItemType.FOLDER,
              ],
            },
            0,
            1,
          ],
        },
      },
    };

    let customSort: Record<string, 1 | -1> | undefined = undefined;
    if (sortMethod && sortField) {
      customSort = {
        [sortField]: sortMethod === SortingMethod.ASC ? 1 : -1,
      };
    }

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        ...(customSort || { sortPriority: 1, addedAt: -1 }),
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];

    if (skip) dataFacetStages.push({ $skip: skip });
    if (limit) dataFacetStages.push({ $limit: limit });

    pipeline.push({
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    });

    const result = await this.model
      .aggregate<CustomDocResponse>(pipeline)
      .exec();

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async excuteFlowOnMultipleExtWrapper(
    { auth, decrypted }: DeprycatedRequest<ExternalSigningEventTokenPayload>,
    body: ExecuteFlowInstanceExternalMultipleDto,
  ) {
    const dtoInstance = plainToInstance(ExecuteFlowInstanceMultipleDto, {
      ...body,
      wizardId: decrypted.wizardId,
    });
    return await this.executeFlowOnMultiple(toObjectId(auth.sub), dtoInstance);
  }

  async executeFlowOnMultiple(
    userId: Types.ObjectId,
    body: ExecuteFlowInstanceMultipleDto,
  ) {
    const ids = body.docs.map((doc) => new Types.ObjectId(doc));
    const wizardId = new Types.ObjectId(body.wizardId);
    const docDocuments = await this.getDocsForExecution(
      ids,
      wizardId,
      body.intendedToSelectAll,
    );
    const mainDoc = docDocuments[0].toObject();
    const digitalWizard =
      mainDoc?.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const { docTemplate, flow } =
      this.validateWizardForExecuteFlow(digitalWizard);
    const dto: ExecuteFlowInstanceDto = {
      stepId: body.stepId,
      texts: [],
      signs: [],
    };
    const execFlowQjobs: DocQJob<ExecuteFlowJobData>[] = [];
    const queueJobRecord: IExecFlowJob = {
      total: execFlowQjobs.length,
      stepId: body.stepId,
      wizardId,
      userId,
    };
    const queueJobRecordDoc =
      this.recordQueueJobService.getNewExecFlowQJobRecord(queueJobRecord);
    for (const docDocument of docDocuments) {
      const doc = docDocument.toObject();

      const { flowSteps, flowStep } = this.getExecuteFlowPrerequisites(
        flow,
        doc.flow,
        dto,
      );

      this.docHelper.validateStepAuthority(flowStep, userId);

      try {
        this.validateExecuteFlowInstance(
          flowStep,
          userId,
          flowSteps,
          flow.force_sequence,
          docTemplate,
          dto,
          true,
        );
      } catch (error) {
        if (body.intendedToSelectAll) {
          continue;
        } else {
          throw error;
        }
      }

      execFlowQjobs.push({
        data: {
          jobRecordId: queueJobRecordDoc._id.toString(),
          docId: doc._id.toString(),
          userId: userId.toString(),
          body: dto,
          type: DocQJobType.EXECUTE_FLOW_STEP,
        },
      });
    }

    if (!execFlowQjobs.length) {
      throw new BadRequestException('No valid documents found for execution');
    }

    const isOngoingJob = await this.recordQueueJobService.isOngoingJob(
      userId,
      wizardId,
    );

    if (isOngoingJob) {
      throw new BadRequestException(
        'There is an ongoing job for this user and wizard',
      );
    }

    const result = await this.dbRecordsUpdateForExecuteFlowOnMultiple(
      queueJobRecordDoc,
      execFlowQjobs,
      body.stepId,
    );

    await this.docQ.addBulk(execFlowQjobs);

    return result;
  }

  private async dbRecordsUpdateForExecuteFlowOnMultiple(
    queueJobRecordDoc: ExecFlowQueueJobDocument,
    qJobs: DocQJob<ExecuteFlowJobData>[],
    stepId: string,
  ) {
    const docIds = qJobs.map((job) => toObjectId(job.data.docId));
    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      queueJobRecordDoc.total = docIds.length;
      await queueJobRecordDoc.save({ session });
      await this.processFlowStepQueueStatusOnMultipleDocs(
        docIds,
        stepId,
        session,
      );
      await session.commitTransaction();
      return queueJobRecordDoc;
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  }

  private async getDocsForExecution(
    ids: Types.ObjectId[],
    wizard: Types.ObjectId,
    intendedToSelectAll: boolean,
  ) {
    const filter: FilterQuery<Doc> = {
      wizard,
      _id: { ...(!intendedToSelectAll ? { $in: ids } : { $nin: ids }) },
    };

    const docs = await this.model.find(filter).populate([
      {
        path: 'wizard',
        populate: {
          path: 'createdBy',
          select: BASE_USER_FIELD_SELECTION_V1,
        },
      },
      {
        path: 'flow.steps.user',
        select: BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
        populate: {
          path: 'signer',
          select: SIGNER_FIELD_SELECTION_V1,
          strictPopulate: false,
        },
      },
      {
        path: 'flow.final_reviewer.user',
        select: BASE_USER_FIELD_SELECTION_V2,
      },
      {
        path: 'owners.user',
        select: BASE_USER_FIELD_SELECTION_V1,
      },
    ]);

    if (!docs.length) {
      throw new DocNotFoundException(`No docs found`);
    }

    if (!intendedToSelectAll && docs.length !== ids.length) {
      const missingIds = ids.filter(
        (id) => !docs.some((d) => d._id.equals(id)),
      );
      if (missingIds.length) {
        throw new DocNotFoundException(
          `Docs from ${missingIds.join(', ')} not found`,
        );
      }
    }

    return docs;
  }

  private async buildAndQueueMultipleNextExecutableStepMailsAndNotifications(
    expandedFlowSteps: ExpandedFlowStep[],
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
    noOfDocs: number,
    currentStepId: string,
  ) {
    if (!expandedFlowSteps.length) return;
    const flow = digitalWizard.flow;
    const allNextExecutableSteps = this.docHelper.getNextExecutableSteps(
      expandedFlowSteps,
      currentStepId,
      flow.force_sequence,
    );
    if (!allNextExecutableSteps.length) return;

    const nextExecutableSteps = allNextExecutableSteps.filter(
      (step) => !step.is_owner,
    );
    if (!nextExecutableSteps.length) return;

    const view = getJobView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
    );
    const notificationTitle = 'New Notification';

    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (
      to: string,
      recipient: string,
      stepName: string,
      href: string,
    ) => {
      const context: IExecStepOnMultipleMailContext = {
        title: MailSubjectEnum.WIZARD_ACTION_REQUIRED_COMBINED,
        recipient,
        stepName,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
        noOfDocs,
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.WIZARD_ACTION_REQUIRED_COMBINED,
          template: MailTemplateEnum.WIZARD_ACTION_REQUIRED_COMBINED,
          to,
        },
      });
    };

    const pushNotificationJob = (
      to: any,
      message: string,
      jobType: NotificationQueueJobDataType,
      redirect: string = view,
    ) => {
      const notificationBody: NotificationBody = {
        title: notificationTitle,
        message,
        notifier: 'System',
        to,
        view: redirect,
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
    for (const flow of nextExecutableSteps) {
      const isInternal = flow.src === UserSrc.INTERNAL;
      const user = flow.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      if (flow.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : this.buildExternalSigningRedirection(extRef, digitalWizard._id)}`;
        pushMailJob(user.email, user.firstName, flow.step_name, href);
      }

      if (flow.notifications_enabled) {
        const message = `New ${noOfDocs} documents under ${digitalWizard.title} requires your attention.`;
        isInternal
          ? pushNotificationJob(
              user._id,
              message,
              NotificationQueueJobDataType.STORE,
            )
          : pushNotificationJob(
              extRef,
              message,
              NotificationQueueJobDataType.EXT_EVENT,
              this.buildExternalSigningRedirection(extRef, digitalWizard._id),
            );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }

    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  private async processSkippedNotifications(
    jobRecord: MongoPlainJsObject<ExecFlowQueueJob>,
    docId: Types.ObjectId,
    stepId: string,
  ) {
    const docDocument = await this.getDocForExecution(docId);
    const doc = docDocument.toObject();
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;

    const expandedFlowSteps = this.digitalWizardHelper.expandFlowStep(
      digitalWizard.flow.steps,
      doc.flow.steps,
    );
    const isAllStepsCompleted =
      this.docHelper.allStepsCompleted(expandedFlowSteps);

    if (!isAllStepsCompleted) {
      return this.buildAndQueueMultipleNextExecutableStepMailsAndNotifications(
        expandedFlowSteps,
        digitalWizard,
        jobRecord.succeeded,
        stepId,
      );
    }

    return this.buildAndQueueMultipleFinalReviewerActionRequiredNotifications(
      doc.flow.final_reviewer?.user as unknown as BaseUserReducedV2,
      digitalWizard,
      jobRecord.succeeded,
    );
  }

  private async updateJobRecordAndProcessSkippedNotifications(
    jobId: string,
    docId: Types.ObjectId,
    stepId: string,
    output: TExecFlowInstanceMainOutput,
  ) {
    const jobRecord = await this.recordQueueJobService.increaseFinishedJobByOne(
      toObjectId(jobId),
      output.isSuccess,
    );
    if (!jobRecord) {
      this.logger.log(`Job record ${jobId} not found`);
      return;
    }
    if (!this.recordQueueJobService.isFinishedJob(jobRecord)) {
      this.logger.log(`all jobs of ${jobId} are not finished`);
      return;
    }

    if (!output.havePendingNotifications) {
      this.logger.log('No pending notifications to build');
      return;
    }

    return this.processSkippedNotifications(jobRecord, docId, stepId);
  }

  private async executeFlowStepAfterWorks(
    jobId: string,
    docId: Types.ObjectId,
    stepId: string,
    output: TExecFlowInstanceMainOutput,
    userId: string,
  ) {
    this.emitTaskUpdateSocketEvent(userId, docId);
    Promise.allSettled([
      this.idleFlowStepQueueStatus(docId, stepId),
      this.updateJobRecordAndProcessSkippedNotifications(
        jobId,
        docId,
        stepId,
        output,
      ),
    ])
      .then(() => {
        this.logger.log('executeFlowStepAfterWorks completed successfully');
      })
      .catch((err) => {
        this.logger.error('executeFlowStepAfterWorks error:', err);
      });
  }

  private async idleFlowStepQueueStatus(docId: Types.ObjectId, stepId: string) {
    const doc = await this.model.findOneAndUpdate(
      { _id: docId, 'flow.steps.step_id': stepId },
      { $set: { 'flow.steps.$.queue_status': QueueStatus.IDLE } },
    );

    if (!doc) throw new Error('Failed to update idle flow step queue status');
  }

  private async processFlowStepQueueStatusOnMultipleDocs(
    docs: Types.ObjectId[],
    stepId: string,
    session?: ClientSession,
  ) {
    await this.model.updateMany(
      { _id: { $in: docs }, 'flow.steps.step_id': stepId },
      { $set: { 'flow.steps.$.queue_status': QueueStatus.PROCESSING } },
      { session },
    );
  }

  async executeExecFlowStepJob(data: ExecuteFlowJobData) {
    const docDocument = await this.getDocForExecution(data.docId);
    const userId = toObjectId(data.userId);

    const output: TExecFlowInstanceMainOutput = {
      isSuccess: false,
      havePendingNotifications: false,
    };
    this.executeFlowInstanceMain(docDocument, data.body, userId, {
      jobGroupId: data.jobRecordId,
    })
      .then((e) => {
        this.logger.log('Successfully execute flow instance');
        output.isSuccess = true;
        output.havePendingNotifications = e.havePendingNotifications;
      })
      .catch((error) => {
        this.logger.error(
          `Failed to log execute flow instance: ${error.message}`,
        );
      })
      .finally(() => {
        this.executeFlowStepAfterWorks(
          data.jobRecordId,
          docDocument._id,
          data.body.stepId,
          output,
          data.userId,
        );
      });
  }

  async finalReviewMultiple(req: RbacUserAuthRequest, body: MultipleJobDto) {
    const userId = req.user._id;
    const ids = body.docs.map((doc) => new Types.ObjectId(doc));
    const wizardId = new Types.ObjectId(body.wizardId);
    const docDocuments = await this.getDocsForExecution(
      ids,
      wizardId,
      body.intendedToSelectAll,
    );
    const execFlowQjobs: DocQJob<ManualCompleteJobData>[] = [];
    const queueJobRecord: IExecFlowJob = {
      total: execFlowQjobs.length,
      finished: 0,
      stepId: finalReviewerStep.id,
      wizardId,
      userId,
    };
    const queueJobRecordDoc =
      this.recordQueueJobService.getNewExecFlowQJobRecord(queueJobRecord);
    for (const docDocument of docDocuments) {
      const doc = docDocument.toObject();
      try {
        this.validateAndGetPrereisitesForCompleteManually(doc, userId);
      } catch (ex) {
        if (body.intendedToSelectAll) {
          continue;
        } else {
          throw ex;
        }
      }

      execFlowQjobs.push({
        data: {
          jobRecordId: queueJobRecordDoc._id.toString(),
          docId: doc._id.toString(),
          userId: userId.toString(),
          type: DocQJobType.EXECUTE_FINAL_REVIEW,
        },
      });
    }

    if (!execFlowQjobs.length) {
      throw new BadRequestException('No valid documents found for execution');
    }

    const isOngoingJob = await this.recordQueueJobService.isOngoingJob(
      userId,
      wizardId,
    );

    if (isOngoingJob) {
      throw new BadRequestException(
        'There is an ongoing job for this user and wizard',
      );
    }

    await this.docQ.addBulk(execFlowQjobs);

    return await this.dbRecordsUpdateForFinalReviewMultiple(
      queueJobRecordDoc,
      execFlowQjobs,
    );
  }

  async executeFinalReviewJob(data: ManualCompleteJobData) {
    const docDocument = await this.getDocForExecution(data.docId);
    const userId = new Types.ObjectId(data.userId);
    const output: TExecFlowInstanceMainOutput = {
      isSuccess: false,
      havePendingNotifications: false,
    };
    this.completManuallyMain(docDocument, userId, {
      jobGroupId: data.jobRecordId,
    })
      .then(() => {
        output.isSuccess = true;
        this.logger.log('Successfully completed manual review');
      })
      .catch((err) =>
        this.logger.error(`Failed to complete manual review: ${err.message}`),
      )
      .finally(() =>
        this.finalReviewAfterWorks(
          data.jobRecordId,
          docDocument._id,
          output,
          data.userId,
        ),
      );
  }

  private async processFinalReviewerQueueStatusOnMultipleDocs(
    docs: Types.ObjectId[],
    session?: ClientSession,
  ) {
    await this.model.updateMany(
      { _id: { $in: docs } },
      { $set: { 'flow.final_reviewer.queue_status': QueueStatus.PROCESSING } },
      { session },
    );
  }

  private async dbRecordsUpdateForFinalReviewMultiple(
    queueJobRecordDoc: ExecFlowQueueJobDocument,
    qJobs: DocQJob<ManualCompleteJobData>[],
  ) {
    const docIds = qJobs.map((job) => toObjectId(job.data.docId));
    const session = await this.connection.startSession();
    try {
      session.startTransaction();
      queueJobRecordDoc.total = docIds.length;
      await queueJobRecordDoc.save({ session });
      await this.processFinalReviewerQueueStatusOnMultipleDocs(docIds, session);
      await session.commitTransaction();
      return queueJobRecordDoc;
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  }

  private async finalReviewAfterWorks(
    jobId: string,
    docId: Types.ObjectId,
    output: TExecFlowInstanceMainOutput,
    userId: string,
  ) {
    this.emitTaskUpdateSocketEvent(userId, docId);
    Promise.allSettled([
      this.idleFinalReviewerQueueStatus(docId),
      this.updateJobRecordAndProcessSkippedNotifications(
        jobId,
        docId,
        finalReviewerStep.id,
        output,
      ),
    ])
      .then(() => {
        this.logger.log('finalReviewAfterWorks completed successfully');
      })
      .catch((err) => {
        this.logger.error('finalReviewAfterWorks error:', err);
      });
  }

  private async idleFinalReviewerQueueStatus(docId: Types.ObjectId) {
    const doc = await this.model.findOneAndUpdate(
      { _id: docId },
      { $set: { 'flow.final_reviewer.queue_status': QueueStatus.IDLE } },
    );

    if (!doc)
      throw new Error('Failed to update idle final reviewer queue status');
  }

  private async buildAndQueueMultipleFinalReviewerActionRequiredNotifications(
    finalReviewerUser: BaseUserReducedV2,
    digitalWizard: MongoPlainJsObject<DigitalWizard>,
    noOfDocs: number,
  ) {
    const finalReviewerSlot = digitalWizard.flow?.final_reviewer || null;

    if (!finalReviewerSlot) {
      this.logger.warn(
        'Final reviewer not found and could not send mails/ notifications',
      );
      return;
    }

    const view = getJobView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
    );

    const promises: Promise<any>[] = [];
    if (finalReviewerUser?.email && finalReviewerSlot.mails_enabled) {
      const context: IFinalReviewerActionRequiredMailContext = {
        title: MailSubjectEnum.FINAL_REVIEWER_ACTION_REQUIRED_COMBINED,
        recipient: `${finalReviewerUser.firstName} ${finalReviewerUser.lastName}`,
        wizardTitle: digitalWizard.title,
        href: `${this.internalClientAppBaseUrl}${view}`,
        sender: 'Test Sender',
        noOfDocs,
      };

      const mailerQJobData: TMailerQueueJob['data'] = {
        to: finalReviewerUser.email,
        subject: MailSubjectEnum.FINAL_REVIEWER_ACTION_REQUIRED_COMBINED,
        template: MailTemplateEnum.FINAL_REVIEWER_ACTION_REQUIRED_COMBINED,
        context,
      };

      promises.push(this.mailerQ.add(mailerQJobData));
    }

    if (finalReviewerSlot.notifications_enabled) {
      const notificationQJobs: TNotificationQueueJob[] = [];
      const notificationTitle = 'New Notification';
      const message = `${noOfDocs} new documents under ${digitalWizard.title} ready to finalize.`;

      const notificationBody: NotificationBody = {
        title: notificationTitle,
        message,
        notifier: 'System',
        to: finalReviewerUser._id,
        view,
      };

      notificationQJobs.push({
        data: {
          body: notificationBody,
          jobType: NotificationQueueJobDataType.STORE,
        },
      });

      const sessions =
        await this.userSessionHelperService.getFCMsupportedSessions(
          finalReviewerUser._id,
          expireIns.interanalUserSession as StringValue,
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

      promises.push(this.notificationQ.addBulk(notificationQJobs));
    }

    await Promise.all(promises);
  }

  private async queueNewDocCreatorAckMailsAndNotificationsV2(
    doc: MongoPlainJsObject<Doc>,
    noOfDocs: number,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const creator =
      digitalWizard.createdBy as unknown as MongoPlainJsObject<BaseUserReducedV1>;
    const view = getWizardViewForCreator(digitalWizard._id);
    const context: INewDocCreatorAckMailV2Context = {
      title: MailSubjectEnum.NEW_DOC_CREATOR_ACK_COMBINED,
      recipient: `${creator.firstName} ${creator.lastName}`,
      wizardTitle: digitalWizard.title,
      href: `${this.internalClientAppBaseUrl}${view}`,
      sender: 'Test Sender',
      noOfDocs,
    };

    const mailerQJobData: TMailerQueueJob['data'] = {
      to: creator.email,
      subject: MailSubjectEnum.NEW_DOC_CREATOR_ACK,
      template: MailTemplateEnum.NEW_DOC_CREATOR_ACK,
      context,
    };

    const notificationQJobs: TNotificationQueueJob[] = [];

    const notificationTitle = 'New Notification';
    const message = `${noOfDocs} new documents have been issued through the workflow (${digitalWizard.title}) that you've started.`;

    const notificationBody: NotificationBody = {
      title: notificationTitle,
      message,
      notifier: 'System',
      to: creator._id,
      view,
    };

    notificationQJobs.push({
      data: {
        body: notificationBody,
        jobType: NotificationQueueJobDataType.STORE,
      },
    });

    const sessions =
      await this.userSessionHelperService.getFCMsupportedSessions(
        creator._id,
        expireIns.interanalUserSession as StringValue,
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

    await this.notificationQ.addBulk(notificationQJobs);
    await this.mailerQ.add(mailerQJobData);
  }

  private async queueNewDocFlowUsersAckMailsAndNotificationsV2(
    doc: MongoPlainJsObject<Doc>,
    noOfDocs: number,
  ) {
    const digitalWizard =
      doc.wizard as unknown as MongoPlainJsObject<DigitalWizard>;
    const { flow: docFlow } = doc;
    const { flow } = digitalWizard;
    const expandedFlowSteps = this.digitalWizardHelper.expandFlowStep(
      flow.steps,
      docFlow.steps,
    );
    const notifirebleFlowSteps: TCombinedFlowAndFinalReviewSteps[] =
      expandedFlowSteps.filter(
        (flow) =>
          [
            DigitalWizardFlowStepType.REVIEWER,
            DigitalWizardFlowStepType.SIGNER,
          ].includes(flow.type as DigitalWizardFlowStepType) && !flow.is_owner,
      );
    if (doc.flow.final_reviewer && flow.final_reviewer) {
      const expandedFinalReviewStep = this.docHelper.expandFinalReviewer(
        flow.final_reviewer,
        doc.flow.final_reviewer,
      );
      notifirebleFlowSteps.push(expandedFinalReviewStep);
    }

    if (!notifirebleFlowSteps.length) return;

    const view = getJobView(
      digitalWizard.issue_mode as DigitalWizardIssueMode,
      digitalWizard._id,
    );
    const notificationTitle = 'New Notification';

    const mailerQJobs: TMailerQueueJob[] = [];
    const notificationQJobs: TNotificationQueueJob[] = [];

    const pushMailJob = (to: string, recipient: string, href: string) => {
      const context: INewDocFlowUsersAckMailV2Context = {
        title: MailSubjectEnum.NEW_DOC_FLOW_USERS_ACK,
        recipient,
        wizardTitle: digitalWizard.title,
        href,
        sender: 'Test Sender',
        noOfDocs,
      };
      mailerQJobs.push({
        data: {
          context,
          subject: MailSubjectEnum.NEW_DOC_FLOW_USERS_ACK,
          template: MailTemplateEnum.NEW_DOC_FLOW_USERS_ACK,
          to,
        },
      });
    };

    const pushNotificationJob = (
      to: any,
      message: string,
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
    for (const flow of notifirebleFlowSteps) {
      const isInternal = flow.src === UserSrc.INTERNAL;
      const user = flow.user as unknown as
        | InternalUserDocument
        | ExternalUserDocument;
      const extRef = (user as ExternalUserDocument).ext_ref;

      if (flow.mails_enabled && user?.email) {
        const href = `${isInternal ? this.internalClientAppBaseUrl : this.externalClientAppBaseUrl}${view}`;
        pushMailJob(user.email, user.firstName, href);
      }

      if (flow.notifications_enabled) {
        const message = `${noOfDocs} new documents have been issued through the workflow (${digitalWizard.title}) that you've involed.`;
        isInternal
          ? pushNotificationJob(
              user._id,
              message,
              NotificationQueueJobDataType.STORE,
            )
          : pushNotificationJob(
              extRef,
              message,
              NotificationQueueJobDataType.EXT_EVENT,
            );
        await pushFcmJobs(user._id, message, isInternal);
      }
    }
    await this.mailerQ.addBulk(mailerQJobs);
    await this.notificationQ.addBulk(notificationQJobs);
  }

  emitTaskUpdateSocketEvent(user: string, docId: string | Types.ObjectId) {
    this.wsGateway.emitToReference({
      id: user,
      event: WsEventsEnum.TASK_UPDATE,
      payload: {
        docId,
      },
    });
  }

  private buildExternalSigningRedirection = (
    extRef: Types.ObjectId | undefined,
    wizard: Types.ObjectId,
  ) => {
    if (!extRef) return;
    const tData: ExternalSigningEventTokenPayload = {
      extRef: extRef.toString(),
      wizardId: wizard.toString(),
    };
    const token = this.cryptoService.encrypt(JSON.stringify(tData));
    return `${this.internalClientAppBaseUrl}${getExternalUserJobsView(token)}`;
  };
}
