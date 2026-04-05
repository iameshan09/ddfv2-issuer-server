type TExecuteFlowInstanceMainOptions = {
  jobGroupId?: string;
};

type TExecFlowInstanceMainOutput = {
  isSuccess: boolean;
  havePendingNotifications: boolean;
};

type TEndorseOutput = {
  isSuccess: boolean;
};

export {
  TExecFlowInstanceMainOutput,
  TExecuteFlowInstanceMainOptions,
  TEndorseOutput,
};
