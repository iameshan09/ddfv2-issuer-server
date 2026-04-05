import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type AddressDocument = HydratedDocument<Address>;

@Schema({ _id: false })
export class Address {
    @Prop({ trim: true, maxlength: 100 })
    street?: string;

    @Prop({ trim: true, maxlength: 50 })
    city?: string;

    @Prop({ trim: true, maxlength: 50 })
    state?: string;

    @Prop({ trim: true, maxlength: 20 })
    postalCode?: string;

    @Prop({ trim: true, maxlength: 50 })
    country?: string;
}

export const AddressSchema = SchemaFactory.createForClass(Address);