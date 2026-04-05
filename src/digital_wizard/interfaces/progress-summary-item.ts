import DocFlowStepStatus from 'src/common/enums/doc-flow-step-status.enum';

interface ProgressSummaryItem {
  stepId: string;
  stepName: string;
  status: DocFlowStepStatus;
  responsible: boolean;
  completed_at?: Date;
}

export default ProgressSummaryItem;
