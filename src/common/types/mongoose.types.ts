import { PopulateOptions, Types } from 'mongoose';

type CustomPopulateOptions = PopulateOptions | (string | PopulateOptions)[];

type MongoPlainJsObject<T> = T & {
  _id: Types.ObjectId;
  __v?: number;
};

export { CustomPopulateOptions, MongoPlainJsObject };
