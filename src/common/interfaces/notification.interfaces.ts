import { Types } from 'mongoose';
import Severity from '../enums/severity.enum';

interface NotificationBody {
  notifier: string;
  to: string | Types.ObjectId;
  message: string;
  title: string;
  view?: string;
  type?: Severity;
}

interface FcmNotificationBody {
  title: string;
  body: string;
  token: string;
}

export { NotificationBody, FcmNotificationBody };
