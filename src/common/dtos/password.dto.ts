import { MinLength, MaxLength } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

export class PasswordDto {
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @MaxLength(30, { message: 'Password must not exceed 30 characters.' })
  @IsCustomString()
  password: string;
}
