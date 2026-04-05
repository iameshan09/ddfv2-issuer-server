import DocExceptionType from 'src/common/enums/exceptions/doc_exception_type.enum';
import { NotFoundException } from '../not-found.exception';

class DocNotFoundException extends NotFoundException {
  constructor(message: string) {
    super(message, DocExceptionType.DOC_NOT_FOUND);
  }
}

export { DocNotFoundException };
