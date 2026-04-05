import NotificationQueueJobDataType from '../enums/notification-queue-job-data-type.enum';
import {
  FcmNotificationBody,
  NotificationBody,
} from './notification.interfaces';

interface TNotificationQueueJobData {
  body: NotificationBody | FcmNotificationBody;
  jobType: NotificationQueueJobDataType;
}

interface TNotificationQueueJob {
  data: TNotificationQueueJobData;
}

export { TNotificationQueueJobData, TNotificationQueueJob };
