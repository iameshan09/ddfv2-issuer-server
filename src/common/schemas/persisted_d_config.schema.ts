import { Prop, Schema } from '@nestjs/mongoose';
import DConfigType from '../enums/d-config-type.enum';
import PersistedEvmConfig from './persisted-evm-config.schema';

@Schema({ _id: false })
class PersistedDConfig {
  @Prop({
    required: true,
    enum: DConfigType,
  })
  type: string;

  @Prop({
    type: PersistedEvmConfig,
  })
  evmConfig?: PersistedEvmConfig;
}

export default PersistedDConfig;
