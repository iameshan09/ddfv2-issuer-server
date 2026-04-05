import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { trimAndLowercase } from '../../../utils/string.utils';

@ValidatorConstraint({ name: 'isUniqueWhenDefined', async: false })
export class IsUniqueWhenDefinedConstraint
  implements ValidatorConstraintInterface
{
  validate(array: any[], args: ValidationArguments): boolean {
    if (!Array.isArray(array)) return false;

    const [property] = args.constraints;
    const definedValues = array
      .map((item) => item?.[property])
      .filter((value) => value !== undefined && value !== null);

    const normalizedValues = definedValues.map((val) =>
      typeof val === 'string' ? trimAndLowercase(val) : val,
    );

    return new Set(normalizedValues).size === normalizedValues.length;
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property} must have unique ${args.constraints[0]} values (ignoring undefined or null)`;
  }
}

export function IsUniqueWhenDefined(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsUniqueWhenDefinedConstraint,
    });
  };
}
