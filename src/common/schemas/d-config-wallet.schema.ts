import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class DconfigWallet {
  @Prop({
    required: true,
    trim: true,
  })
  address: string;

  @Prop({
    required: true,
  })
  keystore: string;
}

export default DconfigWallet;
