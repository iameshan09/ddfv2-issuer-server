import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

function AreAllArraysSameLength(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'areAllArraysSameLength',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!Array.isArray(value) || value.length === 0) return true;
          const prop = args.constraints[0];
          const lengths = value.map((item: any) =>
            Array.isArray(item[prop]) ? item[prop].length : undefined,
          );
          const firstLength = lengths[0];
          return lengths.every((len) => len === firstLength);
        },
        defaultMessage(args: ValidationArguments) {
          return `All '${args.property}' arrays must have the same length in '${args.targetName}'.`;
        },
      },
    });
  };
}

export default AreAllArraysSameLength;
