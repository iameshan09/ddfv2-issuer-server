import { Types } from 'mongoose';

interface IQjobGroup {
  total: number;
  userId: Types.ObjectId;
  succeeded?: number;
  finished?: number;
}

export default IQjobGroup;
