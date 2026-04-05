import { Types } from 'mongoose';
import IQjobGroup from './queue-job-group.interface';

interface IExecFlowJob extends IQjobGroup {
  stepId: string;
  wizardId: Types.ObjectId;
}

export default IExecFlowJob;
