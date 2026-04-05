import { Types } from "mongoose";


export interface DummySignerFilter {
    _id?: Types.ObjectId;
    email?: string;
    name?: string;
}