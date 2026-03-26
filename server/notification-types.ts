export type NotificationRecord = {
  id: string;
  notificationType: string;
  entityType: string | null;
  entityId: string | null;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export interface NotificationService {
  createNotification(input: {
    userId: string;
    notificationType: "reply" | "moderation_notice";
    entityType: string;
    entityId: string;
    message: string;
  }): Promise<void>;
  listNotifications(userId: string): Promise<NotificationRecord[]>;
  markAllRead(userId: string): Promise<{ updated: number }>;
}
