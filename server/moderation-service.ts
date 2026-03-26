import { desc, eq } from "drizzle-orm";
import { createDb } from "../db/client";
import { loadEnvironment } from "../db/env";
import {
  moderationActions as moderationActionsTable,
  profiles as profilesTable,
  reports as reportsTable,
} from "../db/schema";
import type { ModerationService, ReportRecord } from "./moderation-types";

const mockReports: ReportRecord[] = [];

export function createModerationService(): ModerationService {
  loadEnvironment();

  if (!process.env.DATABASE_URL) {
    return createMockModerationService();
  }

  return createDatabaseModerationService();
}

function createMockModerationService(): ModerationService {
  return {
    async createReport(input) {
      const report: ReportRecord = {
        id: crypto.randomUUID(),
        targetType: input.targetType,
        targetId: input.targetId,
        reasonCode: input.reasonCode,
        details: input.details || null,
        status: "open",
        reporterDisplayName: "Authenticated User",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      mockReports.unshift(report);
      return { report };
    },
    async listReports(status) {
      return status ? mockReports.filter((report) => report.status === status) : mockReports;
    },
    async updateReportStatus(input) {
      const report = mockReports.find((item) => item.id === input.reportId);
      if (!report) {
        throw new Error("Report not found.");
      }

      report.status = input.status;
      return { report, notifyUserId: null };
    },
  };
}

function createDatabaseModerationService(): ModerationService {
  const db = createDb();

  return {
    async createReport(input) {
      const profile = await db.query.profiles.findFirst({
        where: eq(profilesTable.userId, input.reporterId),
      });

      const inserted = await db
        .insert(reportsTable)
        .values({
          reporterId: input.reporterId,
          targetType: input.targetType,
          targetId: input.targetId,
          reasonCode: input.reasonCode,
          details: input.details || null,
          status: "open",
        })
        .returning({
          id: reportsTable.id,
          targetType: reportsTable.targetType,
          targetId: reportsTable.targetId,
          reasonCode: reportsTable.reasonCode,
          details: reportsTable.details,
          status: reportsTable.status,
          createdAt: reportsTable.createdAt,
        });

      return {
        report: {
          ...inserted[0],
          reporterDisplayName: profile?.displayName ?? "Unknown reporter",
          createdAt: inserted[0].createdAt.toISOString().slice(0, 10),
        },
      };
    },
    async listReports(status) {
      const baseQuery = db
        .select({
          id: reportsTable.id,
          targetType: reportsTable.targetType,
          targetId: reportsTable.targetId,
          reasonCode: reportsTable.reasonCode,
          details: reportsTable.details,
          status: reportsTable.status,
          createdAt: reportsTable.createdAt,
          reporterDisplayName: profilesTable.displayName,
        })
        .from(reportsTable)
        .leftJoin(profilesTable, eq(profilesTable.userId, reportsTable.reporterId))
        .orderBy(desc(reportsTable.createdAt));

      const rows = status
        ? await baseQuery.where(eq(reportsTable.status, status as any))
        : await baseQuery;

      return rows.map((row) => ({
        id: row.id,
        targetType: row.targetType,
        targetId: row.targetId,
        reasonCode: row.reasonCode,
        details: row.details,
        status: row.status,
        reporterDisplayName: row.reporterDisplayName ?? "Unknown reporter",
        createdAt: row.createdAt.toISOString().slice(0, 10),
      }));
    },
    async updateReportStatus(input) {
      const updated = await db
        .update(reportsTable)
        .set({
          status: input.status,
          updatedAt: new Date(),
        })
        .where(eq(reportsTable.id, input.reportId))
        .returning({
          id: reportsTable.id,
          targetType: reportsTable.targetType,
          targetId: reportsTable.targetId,
          reasonCode: reportsTable.reasonCode,
          details: reportsTable.details,
          status: reportsTable.status,
          createdAt: reportsTable.createdAt,
          reporterId: reportsTable.reporterId,
        });

      if (!updated[0]) {
        throw new Error("Report not found.");
      }

      await db.insert(moderationActionsTable).values({
        targetType: updated[0].targetType,
        targetId: updated[0].targetId,
        actionType: input.actionType,
        reason: input.reason,
        performedBy: input.performedBy,
        reportId: updated[0].id,
      });

      const reporter = await db.query.profiles.findFirst({
        where: eq(profilesTable.userId, updated[0].reporterId),
      });

      return {
        report: {
          id: updated[0].id,
          targetType: updated[0].targetType,
          targetId: updated[0].targetId,
          reasonCode: updated[0].reasonCode,
          details: updated[0].details,
          status: updated[0].status,
          reporterDisplayName: reporter?.displayName ?? "Unknown reporter",
          createdAt: updated[0].createdAt.toISOString().slice(0, 10),
        },
        notifyUserId: updated[0].reporterId,
      };
    },
  };
}
