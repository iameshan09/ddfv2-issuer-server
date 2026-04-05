import { DocOwner } from 'src/common/schemas/doc-owner.schema';
import { DocFlowStep } from 'src/common/schemas/doc_flow_step.schema';

interface DistinctDocData {
  steps: DocFlowStep[];
  owners: DocOwner[];
}

export default DistinctDocData;
