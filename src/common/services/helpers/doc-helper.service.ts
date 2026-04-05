import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { first, isEqual } from 'lodash';
import {
  FilterQuery,
  Model,
  PopulateOptions,
  SortOrder,
  Types,
} from 'mongoose';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';
import DocFlowStepStatus from 'src/common/enums/doc-flow-step-status.enum';
import DocStatus from 'src/common/enums/doc_status.enum';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';
import { BadRequestException } from 'src/common/exceptions/http/bad-request.exception';
import BaseUserKycVerificationRequiredException from 'src/common/exceptions/http/base-user/base-user-kyc-verification-required.exception';
import BaseUserSignatureRequiredException from 'src/common/exceptions/http/base-user/base-user-signature-required.exception';
import { UnauthorizedUserException } from 'src/common/exceptions/http/common.exception';
import { ConflictException } from 'src/common/exceptions/http/conflict.exception';
import {
  DocFlowFinalReviewerAlreadyProcessedException,
  DocFlowFinalReviewerIncorrectStatusException,
  DocFlowStepAlreadyProcessedException,
  DocFlowStepCannotBeSystemSignerException,
  DocFlowStepIncompatibleSignsException,
  DocFlowStepIncompatibleTextsException,
  DocFlowStepIncorrectStatusException,
  DocFlowStepInvalidExecutionOrderException,
  DocFlowStepNotFoundException,
  DocNotFoundException,
  DocStatusIncompatibleWithActionException,
} from 'src/common/exceptions/http/doc.exception';
import { ForbiddenException } from 'src/common/exceptions/http/forbidden.exception';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import { NotFoundException } from 'src/common/exceptions/http/not-found.exception';
import { UnauthorizedException } from 'src/common/exceptions/http/unauthorized.exception';
import { BaseUserReducedV2 } from 'src/common/interfaces/base-user-schema.interfaces';
import { BaseUserDocument } from 'src/common/schemas/common/base_user.schema';
import DigitalWizardDocTemplate from 'src/common/schemas/digital_wizard_doc_template.schema';
import DigitalWizardFlowFinalReviewer from 'src/common/schemas/digital_wizard_flow_final_reviewer.schema';
import { Doc, DocDocument } from 'src/common/schemas/doc.schema';
import { DocFlowStep } from 'src/common/schemas/doc_flow_step.schema';
import {
  ExpandedFinalReviewStep,
  ExpandedFlowStep,
} from 'src/common/types/digital-wizard-helper.types';
import {
  CustomPopulateOptions,
  MongoPlainJsObject,
} from 'src/common/types/mongoose.types';
import { ExecuteFlowInstanceDto } from 'src/doc/dto/execute-flow-instance.dto';
import {
  PdfBuilderOptionPage,
  PdfBuilderOptions,
  PdfBuilderOptionsV2,
} from '../custom-pdf-builder.service';
import {
  DummySigner,
  DummySignerDocument,
} from 'src/common/schemas/dummy_signer.schema';
import CustomFetchService from '../custom-fetch.service';
import { DummySignerReduced } from 'src/common/interfaces/dummy-signer-schema.interfaces';
import { EndorsementMetadata } from 'src/common/schemas/doc-endorsement-metadata.schema';
import HederaService from '../hedera.service';
import { DocDresponse } from 'src/common/interfaces/doc.interfaces';
import CryptoService from '../crypto.service';
import DocValidityStatus from 'src/common/enums/doc-validity.enum';
import Severity from 'src/common/enums/severity.enum';
import FilebaseService from '../filebase.service';
import EnvVariableService from '../env-variable.service';
import DConfigType from 'src/common/enums/d-config-type.enum';
import {
  ExpandedOwner,
  ExpandedSignComponent,
  ExpandedTextComponent,
} from 'src/common/types/doc-helper.types';
import { DocFlowFinalReviewer } from 'src/common/schemas/doc-flow-final-reviewer.schema';
import DocFlow from 'src/common/schemas/doc_flow.schema';
import { DocOwner } from 'src/common/schemas/doc-owner.schema';
import OwnershipSlot from 'src/common/schemas/digital_wizard_ownership_slot.schema';
import Web3Service from '../web3.service';
import Dconfig from 'src/common/schemas/d-config.schema';
import { S3_BUCKET_SUB_FOLDER_BACKUP } from 'src/common/constants/s3-bucket-sub-folders.constants';
import { toObjectId } from 'src/utils/string.utils';
import NavEnum from 'src/common/enums/nav.enum';
import UserSrc from 'src/common/enums/user_src.enum';
import finalReviewerStep from 'src/common/constants/final-reviewer-step.constants';
import { AuditTrailOwner } from 'src/doc/doc.interfaces';
import { email } from 'zod';
import { InternalUser } from 'src/common/schemas/internal-user.schema';

@Injectable()
class DocHelperService {
  constructor(
    @InjectModel(Doc.name)
    private readonly docModel: Model<Doc>,
    private readonly customFetchService: CustomFetchService,
    private readonly hederaService: HederaService,
    private readonly cryptoService: CryptoService,
    private readonly filebaseService: FilebaseService,
    private readonly web3Service: Web3Service,
  ) {}

  async getDocsByWizard(wizard: Types.ObjectId) {
    return this.docModel.find({ wizard });
  }

  async getDocByWizardOrThrow<T = DocDocument>(
    wizard: Types.ObjectId,
    id: Types.ObjectId | string,
    populate?: CustomPopulateOptions,
  ) {
    const _id = toObjectId(id);
    const query = this.docModel.findOne({ wizard, _id });
    if (populate) {
      query.populate(populate);
    }
    const doc = await query.exec();
    if (!doc) {
      throw new DocNotFoundException(
        `Doc not found for wizard ${wizard.toString()} and _id ${id.toString()}`,
      );
    }
    return doc as T;
  }

  async findByIdOrThrow(
    id: string | Types.ObjectId,
    populate?: CustomPopulateOptions,
  ) {
    const query = this.docModel.findById(id);
    if (populate) {
      query.populate(populate);
    }
    const doc = await query.exec();
    if (!doc) {
      throw new DocNotFoundException(`Doc not found for id ${id}`);
    }
    return doc;
  }

  getPreviousSteps(flowSteps: ExpandedFlowStep[], stepId: string) {
    const i = flowSteps.findIndex((step) => step.step_id === stepId);
    return i === -1 ? [] : flowSteps.slice(0, i);
  }

  getNextSteps(flowSteps: ExpandedFlowStep[], stepId: string) {
    const index = flowSteps.findIndex((step) => step.step_id === stepId);
    return index === -1 ? [] : flowSteps.slice(index + 1);
  }

  allStepsCompleted(flowSteps: ExpandedFlowStep[]) {
    return flowSteps.every(
      (step) => step.status === DocFlowStepStatus.COMPLETED,
    );
  }

  isPrerequisiteStep(step: ExpandedFlowStep, currentStep: ExpandedFlowStep) {
    return currentStep.prerequisite_steps.includes(step.step_id);
  }

  getPrerequisiteSteps(
    flowSteps: ExpandedFlowStep[],
    currentStep: ExpandedFlowStep,
  ) {
    return flowSteps.filter((step) =>
      this.isPrerequisiteStep(step, currentStep),
    );
  }

  validateExcecutionOrder(
    flowSteps: ExpandedFlowStep[],
    forceSequential: boolean,
    currentFlowStep: ExpandedFlowStep,
  ) {
    const stepsToCheck = forceSequential
      ? this.getPreviousSteps(flowSteps, currentFlowStep.step_id)
      : this.getPrerequisiteSteps(flowSteps, currentFlowStep);

    if (!this.allStepsCompleted(stepsToCheck)) {
      throw new DocFlowStepInvalidExecutionOrderException(
        `Previous steps are not completed for step ${currentFlowStep.step_id}`,
      );
    }
  }

  validateStepStatus(flowStep: ExpandedFlowStep) {
    if (flowStep.status === DocFlowStepStatus.COMPLETED) {
      throw new DocFlowStepAlreadyProcessedException(
        `Step ${flowStep.step_id} is already completed`,
      );
    }

    if (flowStep.status !== DocFlowStepStatus.PENDING) {
      throw new DocFlowStepIncorrectStatusException(
        `Step ${flowStep.step_id} is not ${DocFlowStepStatus.PENDING}`,
      );
    }
  }

  ensureNotSystemSigner(flowStep: ExpandedFlowStep) {
    if (flowStep.type === DigitalWizardFlowStepType.DUMMY_SIGNER) {
      throw new DocFlowStepCannotBeSystemSignerException(
        'Execution of system signer is not allowed',
      );
    }
  }

  validateStepAuthority(flowStep: ExpandedFlowStep, authUser: Types.ObjectId) {
    const user = flowStep.user as unknown as BaseUserReducedV2;
    if (!user._id.equals(authUser)) {
      throw new UnauthorizedUserException(
        'User is not allowed to execute this step',
      );
    }

    if (
      flowStep.is_required_kyc &&
      user.nicVerification.status !== NicVerificationStatus.VERIFIED
    ) {
      throw new BaseUserKycVerificationRequiredException(
        'KYC verification is required to execute this step',
      );
    }

    if (flowStep.type === DigitalWizardFlowStepType.SIGNER && !user.signer) {
      throw new BaseUserSignatureRequiredException(
        'Signature is required to execute this step',
      );
    }
  }

  isPendingSystemSigner(flowStep: ExpandedFlowStep) {
    return (
      flowStep.type === DigitalWizardFlowStepType.DUMMY_SIGNER &&
      flowStep.status !== DocFlowStepStatus.COMPLETED
    );
  }

  isPendingActionUser(flowStep: ExpandedFlowStep) {
    return (
      [
        DigitalWizardFlowStepType.REVIEWER,
        DigitalWizardFlowStepType.SIGNER,
      ].includes(flowStep.type as DigitalWizardFlowStepType) &&
      flowStep.status !== DocFlowStepStatus.COMPLETED
    );
  }

  identifyShouldAutoCompleteSteps(
    flowSteps: ExpandedFlowStep[],
    forceSequential: boolean,
    currentFlowStep: ExpandedFlowStep,
  ): string[] {
    if (forceSequential) {
      const nextSteps = this.getNextSteps(flowSteps, currentFlowStep.step_id);
      const [firstNextStep] = nextSteps;
      if (firstNextStep && this.isPendingSystemSigner(firstNextStep)) {
        return [firstNextStep.step_id];
      }
      return [];
    }

    const stepsToComplete: string[] = [];

    const pendingSystemSigns = flowSteps.filter((s) =>
      this.isPendingSystemSigner(s),
    );

    for (const systemSign of pendingSystemSigns) {
      const allPrerequisiteStepsCompleted = this.getPrerequisiteSteps(
        flowSteps,
        systemSign,
      )
        .filter((s) => s.step_id !== currentFlowStep.step_id)
        .every((e) => e.status === DocFlowStepStatus.COMPLETED);

      if (allPrerequisiteStepsCompleted) {
        stepsToComplete.push(systemSign.step_id);
      }
    }

    return stepsToComplete;
  }

  findFlowStep(flowSteps: ExpandedFlowStep[], stepId: string) {
    return flowSteps.find((step) => step.step_id === stepId);
  }

  findFlowStepOrThrow(flowSteps: ExpandedFlowStep[], stepId: string) {
    const flowStep = this.findFlowStep(flowSteps, stepId);
    if (!flowStep) {
      throw new DocFlowStepNotFoundException(
        `Flow step not found for id ${stepId}`,
      );
    }
    return flowStep;
  }

  expandDwDocTemplateBasicPageComponents(
    docTemplate: DigitalWizardDocTemplate,
    docFlowSteps: DocFlowStep[],
  ) {
    const expandComponents = (components: any[]) =>
      components.map((component) => {
        const flowStep = docFlowSteps.find(
          (step) => step.step_id === component?.flow_step_id,
        );
        if (!flowStep) throw new InternalErrorException('flowStep not found');
        return { ...component, user: flowStep.user._id };
      });

    const allTextComponents = docTemplate.pages.flatMap(
      (page) => page.text_components,
    );
    const allSignComponents = docTemplate.pages.flatMap(
      (page) => page.image_components,
    );

    return {
      expandedTextComponents: expandComponents(
        allTextComponents,
      ) as ExpandedTextComponent[],
      expandedSignComponents: expandComponents(
        allSignComponents,
      ) as ExpandedSignComponent[],
    };
  }

  validateSignsAndTexts(
    expandedTextComponents: ExpandedTextComponent[],
    expandedSignComponents: ExpandedSignComponent[],
    body: ExecuteFlowInstanceDto,
    authUserId: Types.ObjectId,
    ignoreSignComponentValidation = false,
  ) {
    const getUserComponentIds = (
      components: { user: Types.ObjectId; component_id: string }[],
    ) =>
      components
        .filter((component) => component.user.equals(authUserId))
        .map((component) => component?.component_id)
        .sort();

    const getFilledComponentIds = (
      filledComponents: { component_id: string }[],
    ) => filledComponents.map((item) => item.component_id).sort();

    const validations = [
      {
        expected: getUserComponentIds(expandedTextComponents),
        actual: getFilledComponentIds(body.texts),
        Exception: DocFlowStepIncompatibleTextsException,
        message:
          'Text components ids are not equal to the ones in the doc template',
      },
    ];

    if (!ignoreSignComponentValidation) {
      validations.push({
        expected: getUserComponentIds(expandedSignComponents),
        actual: getFilledComponentIds(body.signs),
        Exception: DocFlowStepIncompatibleSignsException,
        message:
          'Sign components ids are not equal to the ones in the doc template',
      });
    }

    for (const { expected, actual, Exception, message } of validations) {
      if (!isEqual(expected, actual)) {
        throw new Exception(message);
      }
    }
  }

  expandFinalReviewer(
    wizardFlowFinalReviewer: DigitalWizardFlowFinalReviewer,
    docFlowFinalReviewer: DocFlowFinalReviewer,
  ): ExpandedFinalReviewStep {
    if (!docFlowFinalReviewer?.user)
      throw new InternalErrorException('docFinalReviewer?.user undefined');

    return {
      ...wizardFlowFinalReviewer,
      ...docFlowFinalReviewer,
      step_id: finalReviewerStep.id,
      step_name: finalReviewerStep.name,
      path: UserSrc.INTERNAL,
    };
  }

  validateFinalSignAuthority(
    authUser: Types.ObjectId,
    expandedFinalReviewer: ExpandedFinalReviewStep,
  ) {
    const user = expandedFinalReviewer.user as unknown as BaseUserReducedV2;
    if (!user._id.equals(authUser)) {
      throw new UnauthorizedUserException(
        'User is not allowed to execute this step',
      );
    }

    if (
      expandedFinalReviewer.is_required_kyc &&
      user.nicVerification.status !== NicVerificationStatus.VERIFIED
    ) {
      throw new BaseUserKycVerificationRequiredException(
        'KYC verification is required to execute this step',
      );
    }
  }

  ensureManualStepsCompletedAndGetAutoCompleteSteps(
    flowSteps: ExpandedFlowStep[],
  ): string[] {
    const notCompletedSteps = flowSteps.filter(
      (step) => step.status === DocFlowStepStatus.PENDING,
    );

    if (!notCompletedSteps.length) return [];

    const containsNonSystemSigner = notCompletedSteps.some(
      (e) => e.type !== DigitalWizardFlowStepType.DUMMY_SIGNER,
    );

    if (containsNonSystemSigner) {
      throw new DocFlowStepInvalidExecutionOrderException(
        `Flow contains pending steps`,
      );
    }

    return notCompletedSteps.map((e) => e.step_id);
  }

  isAllStepsCompleted(docFlowSteps: DocFlowStep[]) {
    return docFlowSteps.every(
      (step) => step.status === DocFlowStepStatus.COMPLETED,
    );
  }

  ensureAllStepsCompleted(docFlowSteps: DocFlowStep[]) {
    const allStepsCompleted = this.isAllStepsCompleted(docFlowSteps);

    if (!allStepsCompleted) {
      throw new DocFlowStepInvalidExecutionOrderException(
        `Flow contains pending steps`,
      );
    }
  }

  ensureStatusInRequiredStatus(
    doc: DocDocument | MongoPlainJsObject<Doc>,
    requiredStatus: DocStatus,
  ) {
    if (doc.status !== requiredStatus)
      throw new DocStatusIncompatibleWithActionException(
        `Doc status must be ${requiredStatus} to perform this action`,
      );
  }

  async getPdfBuilderOptions(
    docTemplate: DigitalWizardDocTemplate,
    doc: DocDocument | MongoPlainJsObject<Doc>,
  ): Promise<PdfBuilderOptionsV2> {
    const bufferPromise = this.customFetchService.fetchFileBuffer(
      docTemplate.src,
    );

    const stepIdToImageBuffer: Record<string, Buffer> = {};
    const pagePromises = docTemplate.pages.map(async (page) => {
      const imageComponentsPromise = Promise.all(
        page.image_components?.map(async (component) => {
          const docFlowStep = doc.flow.steps.find(
            (step) => step.step_id === component.flow_step_id,
          );
          if (!docFlowStep) {
            throw new InternalErrorException('docFlowStep not found');
          }
          if (docFlowStep?.status !== DocFlowStepStatus.COMPLETED)
            return undefined;

          if (!stepIdToImageBuffer[component.flow_step_id]) {
            let src: string;
            if (docFlowStep.path === DummySigner.name) {
              const dummySigner =
                docFlowStep.user as unknown as DummySignerReduced;
              src = dummySigner.signature_src;
            } else {
              const user = docFlowStep.user as unknown as BaseUserReducedV2;
              if (!user?.signer) {
                throw new InternalErrorException('user.signer undefined');
              }
              src = user.signer.signature_src;
            }
            stepIdToImageBuffer[component.flow_step_id] =
              await this.customFetchService.fetchFileBuffer(src);
          }

          return {
            position: component.position,
            dimensions: component.dimensions,
            buffer: stepIdToImageBuffer[component.flow_step_id],
          };
        }) || [],
      ).then((arr) => arr.filter((v) => v !== undefined));

      const textComponentsPromise = Promise.all(
        page.text_components?.map((component) => {
          const docFlowStep = doc.flow.steps.find(
            (step) => step.step_id === component.flow_step_id,
          );
          if (!docFlowStep)
            throw new InternalErrorException('docFlowStep not found');

          if (docFlowStep?.status !== DocFlowStepStatus.COMPLETED)
            return undefined;

          if (!docFlowStep?.text_items)
            throw new InternalErrorException(
              'docFlowStep.text_items undefined',
            );

          const textItem = docFlowStep.text_items.find(
            (e) => e.component_id === component.component_id,
          );

          if (!textItem) throw new InternalErrorException('textItem not found');

          return {
            position: component.position,
            dimensions: component.dimensions,
            font: component.font,
            value: textItem.text,
          };
        }) || [],
      ).then((arr) => arr.filter((v) => v !== undefined));

      const [image_components, text_components] = await Promise.all([
        imageComponentsPromise,
        textComponentsPromise,
      ]);

      return {
        no: page.no,
        dimensions: page.dimensions,
        resized_dimensions: page.resized_dimensions,
        image_components,
        text_components,
      };
    });

    const bulkPagePromise = Promise.all(pagePromises);

    const [buffer, pages] = await Promise.all([bufferPromise, bulkPagePromise]);

    return {
      buffer,
      pages,
    };
  }

  ensureDocOwnerShouldBeUser(
    doc: DocDocument | MongoPlainJsObject<Doc>,
    authUser: Types.ObjectId,
  ) {
    const docOwner = doc.owners.find((owner) =>
      owner.user._id.equals(authUser),
    );
    if (!docOwner) {
      throw new UnauthorizedUserException('User is not the owner of the doc');
    }
  }

  ensureEndorsementMetadataExists(doc: DocDocument | MongoPlainJsObject<Doc>) {
    if (!doc.endorsement_metadata) {
      throw new InternalErrorException('Endorsement metadata not found');
    }

    return doc.endorsement_metadata;
  }

  async getDocDresponseForConsensus(
    messageTxId: string,
  ): Promise<DocDresponse> {
    return this.hederaService.getCidNsha256(messageTxId);
  }

  async getDocDresponseForSmartContract(
    orgId: Types.ObjectId,
    docId: Types.ObjectId,
    network: number,
  ): Promise<DocDresponse> {
    const orgIdBinaryAddr = this.cryptoService.getBinaryAddress(
      orgId.toString(),
    );
    const docIdBinaryAddr = this.cryptoService.getBinaryAddress(
      docId.toString(),
    );
    return this.web3Service.getCidNsha256(
      orgIdBinaryAddr,
      docIdBinaryAddr,
      network,
    );
  }

  getVerificationMetadata(fileBuffer: Buffer, sha256: string) {
    const bufferHash = this.cryptoService.hashBuffer(fileBuffer);

    let status = DocValidityStatus.VERIFIED;
    let severity = Severity.SUCCESS;

    if (sha256 !== bufferHash) {
      status = DocValidityStatus.TAMPERED;
      severity = Severity.ERROR;
    }

    return { status, severity };
  }

  async getPublicDocumentBuffer(
    cid: string,
    endorsementMetadata: EndorsementMetadata,
    privateKey: string,
  ) {
    const encryptedBuffer = await this.filebaseService.getFile(cid);
    const decryptedBuffer = this.cryptoService.decryptFile(
      encryptedBuffer,
      privateKey,
      {
        enc_pass: endorsementMetadata.encPass,
        iv: endorsementMetadata.iv,
        salt: endorsementMetadata.salt,
      },
    );
    return decryptedBuffer;
  }

  ensureFinalReviewerExists(flow: DocFlow) {
    if (!flow?.final_reviewer) {
      throw new InternalErrorException('Final reviewer is not set in doc flow');
    }

    return flow.final_reviewer;
  }

  validateFinalReviewerStatus(finalReviewer: DocFlowFinalReviewer) {
    if (finalReviewer.status === DocFlowStepStatus.COMPLETED) {
      throw new DocFlowFinalReviewerAlreadyProcessedException(
        `Final reviewer is already completed`,
      );
    }

    if (finalReviewer.status !== DocFlowStepStatus.PENDING) {
      throw new DocFlowFinalReviewerIncorrectStatusException(
        `Final reviewer is not ${DocFlowStepStatus.PENDING}`,
      );
    }
  }

  expandOwners(owners: DocOwner[], ownershipSlots: OwnershipSlot[]) {
    return owners.map((owner) => {
      const ownershipSlot = ownershipSlots.find(
        (slot) => slot.id === owner.slot_id,
      );

      if (!ownershipSlot)
        throw new InternalErrorException('ownershipSlot not found');

      return {
        ...owner,
        ...ownershipSlot,
      };
    });
  }

  getNextExecutableSteps(
    flowSteps: ExpandedFlowStep[],
    currentStepId: string,
    forceSequential: boolean,
  ) {
    if (forceSequential) {
      const nextSteps = this.getNextSteps(flowSteps, currentStepId);
      const [firstNextStep] = nextSteps;
      if (firstNextStep && this.isPendingActionUser(firstNextStep)) {
        return [firstNextStep];
      }
      return [];
    }

    const nextExecutableSteps: ExpandedFlowStep[] = [];

    const pendingActionUsers = flowSteps.filter(
      (s) => this.isPendingActionUser(s) && s.step_id !== currentStepId,
    );

    for (const userStep of pendingActionUsers) {
      const allPrerequisiteStepsCompleted = this.getPrerequisiteSteps(
        flowSteps,
        userStep,
      )
        .filter((s) => s.step_id !== currentStepId)
        .every((e) => e.status === DocFlowStepStatus.COMPLETED);

      if (allPrerequisiteStepsCompleted) {
        nextExecutableSteps.push(userStep);
      }
    }

    return nextExecutableSteps;
  }

  ensureMessageTxIdExists(endorsementMetadata: EndorsementMetadata) {
    if (!endorsementMetadata?.messageTxId) {
      throw new InternalErrorException('Message tx id undefined');
    }

    return endorsementMetadata.messageTxId;
  }

  getBackupFileKey(docId: string | Types.ObjectId) {
    return `${S3_BUCKET_SUB_FOLDER_BACKUP}/${docId}.pdf`;
  }

  convertDocFlowStepsToAuditTrailActions(docFlowSteps: ExpandedFlowStep[]) {
    return docFlowSteps.map((step) => {
      let name: string;
      if (step.type === DigitalWizardFlowStepType.DUMMY_SIGNER) {
        const user = step.user as unknown as DummySignerReduced;
        name = user?.name;
      } else {
        const user = step.user as unknown as BaseUserReducedV2;
        name = `${user?.firstName} ${user?.lastName}`;
      }

      return {
        id: step.step_id,
        name,
        action: step.type as DigitalWizardFlowStepType,
        step_name: step.step_name,
        timestamp: step.completed_at,
      };
    });
  }

  async getNavDoc(
    id: string | Types.ObjectId,
    user: string | Types.ObjectId,
    wizard: Types.ObjectId,
    nav: NavEnum,
  ) {
    const docId = toObjectId(id);
    const userId = toObjectId(user);
    const filter: FilterQuery<Doc> = {
      wizard,
      _id: { $gt: docId },
      $or: [
        { 'flow.final_reviewer.user': userId },
        { 'flow.steps.user': userId },
      ],
    };
    const sort: any = {
      _id: 1,
    };
    if (nav === NavEnum.PREVIOUS) {
      filter._id = { $lt: docId };
      sort._id = -1;
    }

    const navDocs = await this.docModel.find(filter).sort(sort).limit(1);

    return navDocs.length ? navDocs[0]._id : null;
  }

  async getBeforeOrAfterDocId(
    id: string,
    user: string | Types.ObjectId,
    wizard: Types.ObjectId,
    nav: NavEnum,
  ) {
    const navDocId = await this.getNavDoc(id, user, wizard, nav);

    if (!navDocId) {
      throw new DocNotFoundException(`No docs available ${nav} to ${id}`);
    }

    return navDocId;
  }

  async isUserFinalReviewer(wizard: Types.ObjectId, userId: Types.ObjectId) {
    return this.docModel.exists({
      wizard,
      'flow.final_reviewer.user': userId,
    });
  }

  convertExpandedOwnersToAuditTrailOwners(
    owners: ExpandedOwner[],
  ): AuditTrailOwner[] {
    return owners.map((owner) => {
      const user = owner.user as unknown as BaseUserReducedV2;
      return {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        step_name: owner.name,
        src: owner.src as UserSrc,
        nicVerification: user?.nicVerification,
      };
    });
  }

  transformDocOwnerToVaultItemOwners(owner: DocOwner) {
    const user = owner.user as unknown as BaseUserReducedV2;
    if (owner.path === InternalUser.name) return user._id;
    if (!user?.ext_ref)
      throw new InternalErrorException('External user ext_ref undefined');
    return user.ext_ref;
  }

  filterDocOwnersOwnersByPath(owners: DocOwner[], path: string) {
    return owners.filter((owner) => owner.path === path);
  }
}

export default DocHelperService;
