import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class PersistedEvmConfig {
  @Prop({ trim: true })
  network: number;
}

export default PersistedEvmConfig;
