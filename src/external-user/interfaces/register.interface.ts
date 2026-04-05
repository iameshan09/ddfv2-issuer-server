import UserRegistrationCallData from 'src/common/interfaces/user-registration-call-data.interface';

export interface ExternalUserRegistrationCalldata
  extends UserRegistrationCallData {}

export interface ExternalOnboardMailContext {
  recipient: string;
  from: string;
  href: string;
}
