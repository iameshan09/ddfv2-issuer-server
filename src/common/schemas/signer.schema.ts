import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SignerDocument = HydratedDocument<Signer>;

@Schema({ timestamps: true })
export class Signer {
  @Prop({
    required: true,
  })
  signature_src: string;
}

export const SignerSchema = SchemaFactory.createForClass(Signer);
