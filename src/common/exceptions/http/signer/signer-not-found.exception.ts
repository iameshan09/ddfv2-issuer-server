import SignerExceptionType from 'src/common/enums/exceptions/signer-exception-type.enum';
import { NotFoundException } from '../not-found.exception';

class SignerNotFound extends NotFoundException {
  constructor(
    message: string,
    type: string = SignerExceptionType.SIGNER_NOT_FOUND,
  ) {
    super(message, type);
  }
}

export default SignerNotFound;
