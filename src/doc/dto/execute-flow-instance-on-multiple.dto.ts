import IsCustomString from 'src/common/decorators/validators/is-custom-string';
import MultipleJobDto from './multiple-job.dto';
import { OmitType } from '@nestjs/mapped-types';

class ExecuteFlowInstanceMultipleDto extends MultipleJobDto {
  @IsCustomString()
  stepId: string;
}

export class ExecuteFlowInstanceExternalMultipleDto extends OmitType(MultipleJobDto, ['wizardId'] as const) {
  @IsCustomString()
  stepId: string;
}



export default ExecuteFlowInstanceMultipleDto;
