import { NotificationDocument } from "../schemas/notification.schema";

export type NotificationResponse = {
    docCount: number;
    unreadCount: number;
    notifications: NotificationDocument[];
}