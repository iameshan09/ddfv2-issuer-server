import { Types } from 'mongoose';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';
import { DigitalWizardDocument } from 'src/common/schemas/digital_wizard.schema';
import { DocDocument } from 'src/common/schemas/doc.schema';
import { ExternalUserDocument } from 'src/common/schemas/external-user.schema';
import { InternalUserDocument } from 'src/common/schemas/internal-user.schema';
import { SignerDocument } from 'src/common/schemas/signer.schema';

export interface DocumentTimelineItem {
  isOwner: boolean;
  step: string;
  status: string;
  operator: InternalUserDocument | ExternalUserDocument;
  feasibility: boolean;
  name: string;
  type: DigitalWizardFlowStepType | undefined;
  isKycRequired: boolean;
  completed_at?: Date;
}

export interface UserSpecificActions {
  page: number;
  resized_dimensions: NonNullable<
    NonNullable<DigitalWizardDocument['doc_template']>['pages']
  >[number]['resized_dimensions'];
  signatures: NonNullable<
    NonNullable<DigitalWizardDocument['doc_template']>['pages']
  >[number]['image_components'];
  comments: NonNullable<
    NonNullable<DigitalWizardDocument['doc_template']>['pages']
  >[number]['text_components'];
}

export interface MetaData {
  wizard: Types.ObjectId;
  document: Types.ObjectId;
  isFinalReviwer: boolean;
}

export interface IDocNavignation {
  previous: Types.ObjectId | null;
  next: Types.ObjectId | null;
}

interface GetDocForSingleIssueTypeResponse {
  payload: {
    actions: UserSpecificActions[];
    timeline: DocumentTimelineItem[];
    signature: SignerDocument | null;
    metainfo: MetaData;
    navigation: IDocNavignation;
  };
  buffer: Buffer;
}

export default GetDocForSingleIssueTypeResponse;
