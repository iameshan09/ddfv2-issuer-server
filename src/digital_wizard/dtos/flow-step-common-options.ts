import { IsBoolean } from 'class-validator';

class FlowStepCommonOptionsDto {
  @IsBoolean()
  is_required_kyc: boolean;

  @IsBoolean()
  notifications_enabled: boolean;

  @IsBoolean()
  mails_enabled: boolean;
}

export default FlowStepCommonOptionsDto;
