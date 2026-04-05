import DocExceptionType from 'src/common/enums/exceptions/doc_exception_type.enum';
import { NotFoundException } from './not-found.exception';
import { ConflictException } from './conflict.exception';
import { InternalErrorException } from './internal-error.exception';
import { ForbiddenException } from './forbidden.exception';
import { BadRequestException } from './bad-request.exception';

class DocNotFoundException extends NotFoundException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_NOT_FOUND);
  }
}

class DocFlowStepNotFoundException extends NotFoundException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_NOT_FOUND);
  }
}

class DocFlowStepAlreadyProcessedException extends ConflictException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_ALREADY_PROCESSED);
  }
}

class DocFlowStepIncorrectStatusException extends InternalErrorException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_INCORRECT_STATUS);
  }
}

class DocFlowStepCannotBeSystemSignerException extends ForbiddenException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_CANNOT_BE_SYSTEM_SIGNER);
  }
}

class DocFlowStepInvalidExecutionOrderException extends ForbiddenException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_INVALID_EXECUTION_ORDER);
  }
}

class DocFlowStepIncompatibleTextsException extends BadRequestException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_INCOMPATIBLE_TEXTS);
  }
}

class DocFlowStepIncompatibleSignsException extends BadRequestException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_STEP_INCOMPATIBLE_SIGNS);
  }
}

class DocStatusIncompatibleWithActionException extends ConflictException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_STATUS_INCOMPATIBLE_WITH_ACTION);
  }
}

class DocFlowFinalReviewerAlreadyProcessedException extends ConflictException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_FINAL_REVIEWER_ALREADY_PROCESSED);
  }
}

class DocFlowFinalReviewerIncorrectStatusException extends ConflictException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_FLOW_FINAL_REVIEWR_INCORRECT_STATUS);
  }
}

export {
  DocNotFoundException,
  DocFlowStepNotFoundException,
  DocFlowStepAlreadyProcessedException,
  DocFlowStepIncorrectStatusException,
  DocFlowStepCannotBeSystemSignerException,
  DocFlowStepInvalidExecutionOrderException,
  DocFlowStepIncompatibleTextsException,
  DocFlowStepIncompatibleSignsException,
  DocStatusIncompatibleWithActionException,
  DocFlowFinalReviewerAlreadyProcessedException,
  DocFlowFinalReviewerIncorrectStatusException,
};
