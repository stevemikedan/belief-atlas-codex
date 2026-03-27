import { desc, eq, isNull } from "drizzle-orm";
import { createDb } from "../db/client";
import { loadEnvironment } from "../db/env";
import { notifications as notificationsTable } from "../db/schema";
import type { NotificationRecord, NotificationService } from "./notification-types";

const mockNotifications = new Map<string, NotificationRecord[]>();

export function createNotificationService(): NotificationService {
  loadEnvironment();

  if (!process.env.DATABASE_URL) {
    return createMockNotificationService();
  }

  return createDatabaseNotificationService();
}

function createMockNotificationService(): NotificationService {
  return {
    async createNotification(input) {
      const current = mockNotifications.get(input.userId) ?? [];
      current.unshift({
        id: crypto.randomUUID(),
        notificationType: input.notificationType,
        entityType: input.entityType,
        entityId: input.entityId,
        href: input.href ?? null,
        message: input.message,
        readAt: null,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      mockNotifications.set(input.userId, current);
    },
    async listNotifications(userId) {
      return mockNotifications.get(userId) ?? [];
    },
    async markAllRead(userId) {
      const current = mockNotifications.get(userId) ?? [];
      const today = new Date().toISOString().slice(0, 10);
      current.forEach((item) => {
        item.readAt = today;
      });
      return { updated: current.length };
    },
  };
}

function createDatabaseNotificationService(): NotificationService {
  const db = createDb();

  return {
    async createNotification(input) {
      await db.insert(notificationsTable).values({
        userId: input.userId,
        notificationType: input.notificationType,
        entityType: input.entityType,
        entityId: input.entityId,
        payload: { message: input.message, href: input.href ?? null },
      });
    },
    async listNotifications(userId) {
      const rows = await db
        .select()
        .from(notificationsTable)
        .where(eq(notificationsTable.userId, userId))
        .orderBy(desc(notificationsTable.createdAt));

      return rows.map((row) => ({
        id: row.id,
        notificationType: row.notificationType,
        entityType: row.entityType ?? null,
        entityId: row.entityId ?? null,
        href: String((row.payload as { href?: string | null })?.href ?? "") || null,
        message: String((row.payload as { message?: string })?.message ?? row.notificationType),
        readAt: row.readAt ? row.readAt.toISOString().slice(0, 10) : null,
        createdAt: row.createdAt.toISOString().slice(0, 10),
      }));
    },
    async markAllRead(userId) {
      const unread = await db
        .select({ id: notificationsTable.id })
        .from(notificationsTable)
        .where(eq(notificationsTable.userId, userId));

      await db
        .update(notificationsTable)
        .set({ readAt: new Date() })
        .where(eq(notificationsTable.userId, userId));

      return { updated: unread.length };
    },
  };
}
