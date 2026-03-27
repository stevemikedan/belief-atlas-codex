export type NotificationRecord = {
  id: string;
  notificationType: string;
  entityType: string | null;
  entityId: string | null;
  href: string | null;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export interface NotificationService {
  createNotification(input: {
    userId: string;
    notificationType: "reply" | "mention" | "review_request" | "moderation_notice" | "follow_update" | "branch_event";
    entityType: string;
    entityId: string;
    message: string;
    href?: string;
  }): Promise<void>;
  listNotifications(userId: string): Promise<NotificationRecord[]>;
  markAllRead(userId: string): Promise<{ updated: number }>;
}
