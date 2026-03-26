import { useAtlas } from "../hooks/useBeliefAtlas";

export function AtlasPage() {
  const atlas = useAtlas();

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
