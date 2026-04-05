import { Prop, Schema } from '@nestjs/mongoose';
import DconfigWallet from './d-config-wallet.schema';

@Schema({ _id: false })
class EVMConfig {
  @Prop({ trim: true })
  network: number;

  @Prop({
    type: [DconfigWallet],
    default: [],
  })
  wallets: DconfigWallet[];
}

export default EVMConfig;
