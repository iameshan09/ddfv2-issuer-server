import DocCategoryExceptionType from 'src/common/enums/exceptions/doc-category-exception-type.enum';
import { NotFoundException } from '../not-found.exception';

class DocCategoryNotFoundException extends NotFoundException {
  constructor(
    message: string,
    type = DocCategoryExceptionType.DOC_CATEGORY_NOT_FOUND,
  ) {
    super(message, type);
  }
}

export default DocCategoryNotFoundException;
