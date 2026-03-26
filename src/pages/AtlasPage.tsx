import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useAtlas } from "../hooks/useBeliefAtlas";

export function AtlasPage() {
  const atlas = useAtlas();

  if (atlas.isLoading) {
    return (
      <LoadingState
        title="Loading atlas"
        description="Fetching geographic summary signals."
      />
    );
  }

  if (atlas.isError) {
    return (
      <ErrorState
        title="Atlas could not load"
        description="Atlas summary data is unavailable right now."
      />
    );
  }

  if (!atlas.data?.highlights.length) {
    return (
      <EmptyState
        title="No atlas signals yet"
        description="Geo summaries will appear here once systems have atlas data."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Atlas</span>
        <h1>Privacy-safe geographic signals for belief systems</h1>
        <p className="lede">
          The MVP starts with provenance-rich summaries before a full interactive map layer.
        </p>
      </div>
      <div className="card-grid two-up">
        {atlas.data?.highlights.map((item) => (
          <article key={`${item.region}-${item.signal}`} className="card">
            <div className="card-header">
              <span className="eyebrow">{item.region}</span>
              <span className="chip">{item.provenance}</span>
            </div>
            <p>{item.signal}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
