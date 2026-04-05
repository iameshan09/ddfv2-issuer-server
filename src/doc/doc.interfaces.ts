import { Types } from 'mongoose';
import DConfigType from 'src/common/enums/d-config-type.enum';
import { DigitalWizardFlowStepType } from 'src/common/enums/digital_wizard_flow_step_type.enum';
import UserSrc from 'src/common/enums/user_src.enum';
import { VaultItemType } from 'src/common/enums/vault-item-type.enum';
import { BaseUserReducedV2 } from 'src/common/interfaces/base-user-schema.interfaces';
import CustomEvmTransaction from 'src/common/interfaces/custom-evm-transaction.interface';
import CustomHcsData from 'src/common/interfaces/custom-hcs-data.interface';
import { VerificationMetadata } from 'src/common/interfaces/doc.interfaces';
import ReducedOrganization from 'src/common/interfaces/organization-schema.interfaces';
import { MongoPlainJsObject } from 'src/common/types/mongoose.types';

interface CustomDoc {
  id: string;
  title: string;
  addedAt: Date;
  fileUrl: string;
  type: VaultItemType;
  updatedAt: Date;
}

interface TotalRecords {
  count: number;
}

interface CustomDocResponse {
  data: CustomDoc[];
  totalRecords: TotalRecords[];
}

interface AuditTrailAction {
  id: string;
  name: string;
  action: DigitalWizardFlowStepType;
  step_name: string;
  timestamp?: Date;
}

type AuditTrailOwner = MongoPlainJsObject<BaseUserReducedV2> & {
  step_name: string;
  src: UserSrc;
};

interface IPersistedAuditTrailData {
  title: string;
  issueAuthority: ReducedOrganization;
  actions: AuditTrailAction[];
  owners: AuditTrailOwner[];
  endorsedAt: Date;
}

interface AuditTrail extends IPersistedAuditTrailData {
  // title: string;
  // issueAuthority: ReducedOrganization;
  // actions: AuditTrailAction[];
  // owners: AuditTrailOwner[];
  // endorsedAt: Date;
  dDataType: DConfigType;
  dData: CustomHcsData | CustomEvmTransaction;
}

interface ViewDocPayload {
  id: Types.ObjectId | string;
  verificationMetadata: VerificationMetadata;
  auditTrail?: AuditTrail;
}

interface CustomDocOrFolderResponse {
  data: (CustomDoc | CustomFolder)[];
  totalRecords: TotalRecords[];
}

interface CustomFolder {
  id: string;
  name: string;
  addedAt: Date;
  updatedAt: Date;
  type: VaultItemType;
}

export {
  CustomDoc,
  CustomDocResponse,
  ViewDocPayload,
  AuditTrailAction,
  CustomHcsData,
  CustomEvmTransaction,
  AuditTrail,
  CustomDocOrFolderResponse,
  AuditTrailOwner,
  IPersistedAuditTrailData,
};
