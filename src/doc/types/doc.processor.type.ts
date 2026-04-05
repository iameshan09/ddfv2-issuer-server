import DocQJobType from 'src/common/enums/doc-q-job-type.enum';
import { ExecuteFlowInstanceDto } from '../dto/execute-flow-instance.dto';

type DocQJobData<T> = T & {
  type: DocQJobType;
};

type DocQJob<T> = {
  data: DocQJobData<T>;
};

type CommonDocJobData = {
  docId: string;
};

type EndorsementJobData = CommonDocJobData & {
  userId: string;
  options?: EndorseOptions;
};

type ExecuteFlowJobData = CommonDocJobData & {
  jobRecordId: string;
  userId: string;
  body: ExecuteFlowInstanceDto;
};

type ManualCompleteJobData = CommonDocJobData & {
  jobRecordId: string;
  userId: string;
};

export {
  DocQJobData,
  EndorsementJobData,
  DocQJob,
  CommonDocJobData,
  ExecuteFlowJobData,
  ManualCompleteJobData,
};
