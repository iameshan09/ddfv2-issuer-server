import { Types } from 'mongoose';

interface IssueTypeBulkWizardListItem {
  id: string | Types.ObjectId;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  noOfDocs: number;
}

export default IssueTypeBulkWizardListItem;
