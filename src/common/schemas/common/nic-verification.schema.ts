import { Prop, Schema } from '@nestjs/mongoose';
import NicVerificationDocType from 'src/common/enums/custom-analysis-type.enum';
import NicVerificationStatus from 'src/common/enums/nic-verification-status.enum';

@Schema({ _id: false })
class KYCDocuments {
  @Prop({ trim: true, required: true })
  front: string

  @Prop({ trim: true })
  back?: string
}

@Schema({ _id: false })
class NicVerification {
  @Prop({
    enum: NicVerificationStatus,
  })
  status: string;

  @Prop({ trim: true })
  name?: string;

  @Prop({ trim: true })
  no?: string;

  @Prop({ enum: NicVerificationDocType })
  docType?: string;

  @Prop({ type: KYCDocuments })
  kycVerifiedImgKeys?: KYCDocuments;
}

export default NicVerification;
