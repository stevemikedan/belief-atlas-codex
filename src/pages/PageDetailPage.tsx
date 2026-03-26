import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { usePage } from "../hooks/useBeliefAtlas";

export function PageDetailPage() {
  const { pageSlug = "" } = useParams();
  const page = usePage(pageSlug);
  const data = page.data;

  if (page.isLoading) {
    return (
      <LoadingState
        title="Loading page"
        description="Fetching canonical page content and metadata."
      />
    );
  }

  if (page.isError || !data) {
    return (
      <ErrorState
        title="Page could not load"
        description="That page is missing or unavailable right now."
      />
    );
  }

  return (
    <div className="content-grid">
      <article className="panel stack page-prose">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{data.pageType}</span>
            <h1>{data.title}</h1>
          </div>
          <TruthStateBadge truthState={data.truthState} />
        </div>
        <p className="muted">
          {data.system.name} | {data.status} | Updated {data.updatedAt}
        </p>
        <div className="hero-actions">
          <Link to={`/pages/${data.slug}/edit`} className="button button-secondary">
            Edit page
          </Link>
        </div>
        <p>{data.body}</p>
      </article>

      <aside className="panel stack">
        <span className="eyebrow">Revision History</span>
        {data.revisions.map((revision) => (
          <div key={revision.id} className="revision-item">
            <strong>{revision.changeSummary}</strong>
            <span className="muted">
              {revision.editorDisplayName} | {revision.createdAt}
            </span>
          </div>
        ))}
      </aside>
    </div>
  );
}
