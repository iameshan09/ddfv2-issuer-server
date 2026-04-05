import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';
import DocStatus from 'src/common/enums/doc_status.enum';
import ProgressSummaryItem from './progress-summary-item';

interface CustomWizardVariantFirst {
  id: string;
  title: string;
  issue_mode: DigitalWizardIssueMode;
  stage: number;
  createdAt: Date;
  updatedAt: Date;
  latest_update: string;
  status: DocStatus;
  actionProgress: ProgressSummaryItem[];
}

export default CustomWizardVariantFirst;
