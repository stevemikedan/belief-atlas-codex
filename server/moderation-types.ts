export type ReportRecord = {
  id: string;
  targetType: string;
  targetId: string;
  reasonCode: string;
  details: string | null;
  status: "open" | "triaged" | "resolved" | "dismissed";
  reporterDisplayName: string;
  createdAt: string;
};

export interface ModerationService {
  createReport(input: {
    reporterId: string;
    targetType: string;
    targetId: string;
    reasonCode: string;
    details: string;
  }): Promise<{ report: ReportRecord }>;
  listReports(status?: string): Promise<ReportRecord[]>;
  updateReportStatus(input: {
    reportId: string;
    status: "resolved" | "dismissed" | "triaged";
    actionType: "warn" | "hide" | "remove" | "restore" | "escalate";
    reason: string;
    performedBy: string;
  }): Promise<{ report: ReportRecord; notifyUserId: string | null }>;
}
