import { Types } from 'mongoose';

const trimAndLowercase = (str: string) => {
  return str.trim().toLowerCase();
};

const joinStringSpacesWithUnderscore = (str: string) => {
  return str.trim().replace(/\s+/g, '_');
};

const isEqualIgnoringCase = (str1: string, str2: string) => {
  return str1.localeCompare(str2, undefined, { sensitivity: 'accent' }) === 0;
};

const toObjectId = (str: string | Types.ObjectId) => {
  return typeof str === 'string' ? new Types.ObjectId(str) : str;
};

export {
  trimAndLowercase,
  joinStringSpacesWithUnderscore,
  isEqualIgnoringCase,
  toObjectId,
};
