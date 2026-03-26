import { SystemCard } from "../components/cards";
import { useSystems } from "../hooks/useBeliefAtlas";

export function SystemsPage() {
  const systems = useSystems();

  return (
    <section className="stack-lg">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Systems</span>
          <h1>Browse worldview systems</h1>
        </div>
        <div className="chip-row">
          <span className="chip">recent</span>
          <span className="chip">popular</span>
          <span className="chip">alphabetical</span>
        </div>
      </div>
      <div className="card-grid">
        {systems.data?.map((system) => (
          <SystemCard key={system.id} system={system} />
        ))}
      </div>
    </section>
  );
}
