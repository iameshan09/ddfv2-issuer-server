import { Doc } from 'src/common/schemas/doc.schema';
import { MongoPlainJsObject } from 'src/common/types/mongoose.types';

type TEndorsementAfterWorksOptions = {
  jobGroupId?: string;
  doc?: MongoPlainJsObject<Doc>;
};

export default TEndorsementAfterWorksOptions;
