import { Types } from "mongoose";

export interface InternalUserFilter {
    _id?: Types.ObjectId;
    email?: string;
    isActive?: boolean;
    firstname?: string;
    lastname?: string;
    type?: string;
}