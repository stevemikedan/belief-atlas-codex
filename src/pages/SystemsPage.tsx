import { SystemCard } from "../components/cards";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useSystems } from "../hooks/useBeliefAtlas";

export function SystemsPage() {
  const systems = useSystems();

  if (systems.isLoading) {
    return (
      <LoadingState
        title="Loading systems"
        description="Fetching worldview systems from the Belief Atlas index."
      />
    );
  }

  if (systems.isError) {
    return (
      <ErrorState
        title="Systems could not load"
        description="The systems index is unavailable right now."
      />
    );
  }

  if (!systems.data?.length) {
    return (
      <EmptyState
        title="No systems yet"
        description="Create the first system to populate the Belief Atlas index."
      />
    );
  }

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
