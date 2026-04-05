import { Prop } from '@nestjs/mongoose';
import { Types } from 'mongoose';

class QueueJobGrop {
  @Prop({ required: true })
  total: number;

  @Prop({ default: 0 })
  finished: number;

  @Prop({ default: 0 })
  succeeded: number;

  @Prop({ required: true })
  userId: Types.ObjectId;
}

export default QueueJobGrop;
