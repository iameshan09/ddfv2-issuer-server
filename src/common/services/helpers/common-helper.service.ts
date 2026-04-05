import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';

@Injectable()
class CommonHelperService {
  ensureValidObjectId(id: string | Types.ObjectId) {
    if (!Types.ObjectId.isValid(id)) {
      throw new InternalErrorException(
        `value: ${id} cannot convert to ObjectId`,
      );
    }
  }
}

export default CommonHelperService;
