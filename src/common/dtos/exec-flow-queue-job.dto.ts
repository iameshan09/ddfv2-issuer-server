import { IsMongoId, IsNumber } from 'class-validator';
import IsCustomString from '../decorators/validators/is-custom-string';

class ExecFlowQueueJobDto {
  @IsNumber()
  total: number;

  @IsNumber()
  finished: number;

  @IsCustomString()
  stepId: string;

  @IsMongoId()
  @IsCustomString()
  wizardId: string;
}

export default ExecFlowQueueJobDto;
