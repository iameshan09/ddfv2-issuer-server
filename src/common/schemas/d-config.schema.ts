import { Prop, Schema } from '@nestjs/mongoose';
import DConfigType from '../enums/d-config-type.enum';
import DconfigStatusEnum from '../enums/d-config-status.enum';
import EVMConfig from './evm-config.schema';

export interface DecentralizeConfigurationWallet {
  address: string;
  keystore: string;
}

@Schema({ _id: false })
class Dconfig {
  @Prop({
    required: true,
    enum: DConfigType,
    default: DConfigType.CONSENSUS,
  })
  type: string;

  @Prop({
    required: true,
    enum: DconfigStatusEnum,
  })
  status: string;

  @Prop({
    type: EVMConfig,
  })
  evmConfig?: EVMConfig;
}

export default Dconfig;
