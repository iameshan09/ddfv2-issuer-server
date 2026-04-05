import { Prop, Schema } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { REFERENCE_PATH_DIGITAL_DOCUMENT_OWNER_ID } from '../constants/reference_paths.constants';
import { InternalUser } from './internal-user.schema';
import { ExternalUser } from './external-user.schema';

@Schema({
  _id: false,
})
class DocOwner {
  @Prop({ required: true })
  slot_id: string;

  @Prop({ required: true, refPath: REFERENCE_PATH_DIGITAL_DOCUMENT_OWNER_ID })
  user: Types.ObjectId;

  @Prop({
    required: true,
    enum: [InternalUser.name, ExternalUser.name],
  })
  path: string;
}

export { DocOwner };
