import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function AtLeastOneField(
  propertyNames: string[],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'atLeastOneField',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(_: any, args: ValidationArguments) {
          const object = args.object as Record<string, any>;
          return propertyNames.some((key) => object[key] !== undefined);
        },
        defaultMessage(args: ValidationArguments) {
          return `At least one of the following fields must be provided: ${propertyNames.join(', ')}`;
        },
      },
    });
  };
}
