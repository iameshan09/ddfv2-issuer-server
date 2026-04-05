import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class Dimensions {
  @Prop({ required: true })
  width: number;

  @Prop({ required: true })
  height: number;
}

export default Dimensions;
