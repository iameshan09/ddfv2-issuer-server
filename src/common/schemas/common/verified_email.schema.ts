import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
export class VerifiedEmail {
    @Prop({ default: false })
    isEmailVerified: boolean;

    @Prop()
    emailVerifiedAt?: Date;
}
