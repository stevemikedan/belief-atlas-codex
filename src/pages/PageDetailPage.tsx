import { useParams } from "react-router-dom";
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
    <article className="panel stack page-prose">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{data.pageType}</span>
          <h1>{data.title}</h1>
        </div>
        <TruthStateBadge truthState={data.truthState} />
      </div>
      <p className="muted">
        {data.system.name} • Updated {data.updatedAt}
      </p>
      <p>{data.body}</p>
    </article>
  );
}
