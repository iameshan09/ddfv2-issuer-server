import { TransformFnParams } from 'class-transformer';

const transformToNumber = ({ value }: TransformFnParams) => {
  const num = Number(value);
  return isNaN(num) ? undefined : num;
};

const trimString = ({ value }: TransformFnParams) => {
  return typeof value === 'string' ? value.trim() : value;
};

const trimAndLowerCase = ({ value }: TransformFnParams) => {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
};

export { transformToNumber, trimString, trimAndLowerCase };
