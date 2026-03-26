import { useParams } from "react-router-dom";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { usePage } from "../hooks/useBeliefAtlas";

export function PageDetailPage() {
  const { pageSlug = "" } = useParams();
  const page = usePage(pageSlug);
  const data = page.data;

  if (!data) {
    return <section className="panel">Loading page...</section>;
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
