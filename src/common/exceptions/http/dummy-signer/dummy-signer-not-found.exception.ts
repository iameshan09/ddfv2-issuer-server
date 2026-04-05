import { NotFoundException } from '../not-found.exception';
import DummySignerExceptionType from 'src/common/enums/exceptions/dummy-signer-exception-type.enum';

export class DummySignerNotFound extends NotFoundException {
  constructor(
    message: string,
    type: string = DummySignerExceptionType.DUMMY_SIGNER_NOT_FOUND,
  ) {
    super(message, type);
  }
}
