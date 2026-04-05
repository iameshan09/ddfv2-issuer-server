import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
class Font {
  @Prop({ required: true })
  style: string;

  @Prop({ required: true })
  size: number;
}

export default Font;
