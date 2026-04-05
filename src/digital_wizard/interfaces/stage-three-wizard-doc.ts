import { Types } from 'mongoose';
import DocStatus from 'src/common/enums/doc_status.enum';
import ProgressSummaryItem from './progress-summary-item';

interface StageThreeWizardDocListItem {
  id: string;
  wizard: {
    id: Types.ObjectId;
    title: string;
  };
  status: DocStatus;
  latest_update: string;
  actionProgress: ProgressSummaryItem[];
}

export default StageThreeWizardDocListItem;
