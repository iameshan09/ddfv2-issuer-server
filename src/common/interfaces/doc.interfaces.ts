import DocValidityStatus from '../enums/doc-validity.enum';
import HcsEventsEnum from '../enums/hcs-events.enum';
import Severity from '../enums/severity.enum';

interface HCSMessageForEndorsement {
  id: string;
  organization: string;
  orgHolder: string;
  sha256: string;
  fileUrl: string;
  event: HcsEventsEnum;
  auditLogFileUrl?: string;
}

interface DocDresponse {
  cid: string;
  sha256: string;
  auditLogCid?: string;
}

interface VerificationMetadata {
  status: DocValidityStatus;
  severity: Severity;
}

export { HCSMessageForEndorsement, DocDresponse, VerificationMetadata };
