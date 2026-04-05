import { extend } from 'lodash';
import { Types } from 'mongoose';
import IQjobGroup from './queue-job-group.interface';

interface IEdocQueueJobGroup extends IQjobGroup {
  wizardId: Types.ObjectId;
}

export default IEdocQueueJobGroup;
