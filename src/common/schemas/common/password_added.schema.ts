import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class PasswordAdded {
  @Prop({ default: false })
  isAdded: boolean;

  @Prop()
  lastPasswordResetAt?: Date;
}

export default PasswordAdded;
