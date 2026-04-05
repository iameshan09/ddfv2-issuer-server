import { TransformFnParams } from 'class-transformer';
import { Permission } from '../generated/permissions.enum';

const filterPermissionType = ({ value }: TransformFnParams) => {
  return Array.isArray(value)
    ? value.filter((v) => Object.values(Permission).includes(v))
    : value;
};

export default filterPermissionType;
