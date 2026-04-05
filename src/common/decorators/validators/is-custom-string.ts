import { Transform } from 'class-transformer';
import {
  isNotEmpty,
  isString,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { trimAndLowerCase, trimString } from 'src/utils/transformer.utils';

function IsCustomString(
  validationOptions?: ValidationOptions & { lowercase?: boolean },
) {
  return function (object: Object, propertyName: string) {
    Transform(validationOptions?.lowercase ? trimAndLowerCase : trimString)(
      object,
      propertyName,
    );

    registerDecorator({
      name: 'isCustomString',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value, args) {
          return isString(value) && isNotEmpty(value);
        },
        defaultMessage(args) {
          return `${args?.property} must be a non-empty string`;
        },
      },
    });
  };
}

export default IsCustomString;
