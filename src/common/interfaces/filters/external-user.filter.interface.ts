import { Types } from "mongoose";

export interface ExternalUserFilter {
    _id?: Types.ObjectId;
    email?: string;
    isActive?: boolean;
    firstname?: string;
    lastname?: string;
}