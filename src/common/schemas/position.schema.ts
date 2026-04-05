import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class Position {
  @Prop({ required: true })
  x: number;

  @Prop({ required: true })
  y: number;
}

export default Position;
