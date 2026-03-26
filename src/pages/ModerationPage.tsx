import { ErrorState, LoadingState } from "../components/QueryStates";
import { useReports, useUpdateReportStatus } from "../hooks/useBeliefAtlas";

export function ModerationPage() {
  const reports = useReports();
  const updateReportStatus = useUpdateReportStatus();

  if (reports.isLoading) {
    return (
      <LoadingState
        title="Loading moderation queue"
        description="Fetching open reports and moderation context."
      />
    );
  }

  if (reports.isError || !reports.data) {
    return (
      <ErrorState
        title="Moderation unavailable"
        description="The moderation queue could not be loaded."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Moderation</span>
        <h1>Report Queue</h1>
      </div>

      <div className="stack">
        {reports.data.map((report) => (
          <article key={report.id} className="panel stack">
            <div className="section-heading">
              <div>
                <strong>{report.reasonCode}</strong>
                <p className="muted">
                  {report.targetType} | {report.reporterDisplayName} | {report.createdAt}
                </p>
              </div>
              <span className="truth-badge contested">{report.status}</span>
            </div>
            {report.details ? <p>{report.details}</p> : null}
            <div className="hero-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() =>
                  updateReportStatus.mutate({
                    reportId: report.id,
                    status: "resolved",
                    actionType: "remove",
                    reason: "Resolved through moderation queue",
                  })
                }
              >
                Resolve
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() =>
                  updateReportStatus.mutate({
                    reportId: report.id,
                    status: "dismissed",
                    actionType: "restore",
                    reason: "Dismissed through moderation queue",
                  })
                }
              >
                Dismiss
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
