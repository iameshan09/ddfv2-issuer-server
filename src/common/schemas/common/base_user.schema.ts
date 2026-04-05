import { Prop, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Signer } from '../signer.schema';
import NicVerification from './nic-verification.schema';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';
import { VerifiedEmail } from './verified_email.schema';

export type BaseUserDocument = HydratedDocument<BaseUser>;

@Schema()
export class BaseUser {
  @Prop({ required: true, trim: true, maxlength: 50 })
  firstName: string;

  @Prop({ required: true, trim: true, maxlength: 50 })
  lastName: string;

  @Prop({
    trim: true,
    lowercase: true,
    unique: true,
  })
  email: string;

  @Prop({
    type: NicVerification,
    default: { status: NicVerificationStatus.INITIATED },
  })
  nicVerification: NicVerification;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: { isEmailVerified: false } })
  emailVerification: VerifiedEmail;

  @Prop({ type: Types.ObjectId, ref: Signer.name })
  signer?: Types.ObjectId;
}
