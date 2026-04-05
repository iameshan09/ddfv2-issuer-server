import { Prop, Schema } from '@nestjs/mongoose';
import UserSrc from '../enums/user_src.enum';

@Schema({ _id: false })
class OwnershipSlot {
  @Prop({
    required: true,
  })
  id: string;

  @Prop({
    required: true,
  })
  name: string;

  @Prop({
    required: true,
  })
  notifications_enabled: boolean;

  @Prop({
    required: true,
  })
  mails_enabled: boolean;

  @Prop({
    default: false,
  })
  is_required_kyc: boolean;

  @Prop({
    required: true,
    enum: UserSrc,
  })
  src: string;
}

export default OwnershipSlot;
