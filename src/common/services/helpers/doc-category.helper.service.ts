import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UnauthorizedUserException } from 'src/common/exceptions/http/common.exception';
import DocCategoryNotFoundException from 'src/common/exceptions/http/doc-category/doc-category-not-found.exception';
import {
  DocCategory,
  DocCategoryDocument,
} from 'src/common/schemas/doc-category.schema';

@Injectable()
class DocCategoryHelperService {
  constructor(
    @InjectModel(DocCategory.name)
    private docCategoryModel: Model<DocCategory>,
  ) {}

  async findByIdOrThrow(id: string) {
    const docCategory = await this.docCategoryModel.findById(id);
    if (!docCategory) {
      throw new DocCategoryNotFoundException('Doc category not found');
    }
    return docCategory;
  }

  ensureCreatedBy(doc: DocCategoryDocument, authUser: Types.ObjectId) {
    if (!doc.createdBy.equals(authUser)) {
      throw new UnauthorizedUserException(
        'User is not the owner of the doc category',
      );
    }
  }
}

export default DocCategoryHelperService;
