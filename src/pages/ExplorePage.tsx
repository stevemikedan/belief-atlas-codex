import { CommunityCard, SystemCard } from "../components/cards";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useCommunities, useSystems } from "../hooks/useBeliefAtlas";

export function ExplorePage() {
  const systems = useSystems();
  const communities = useCommunities();

  if (systems.isLoading || communities.isLoading) {
    return (
      <LoadingState
        title="Loading discovery surfaces"
        description="Fetching systems and active communities."
      />
    );
  }

  if (systems.isError || communities.isError) {
    return (
      <ErrorState
        title="Explore could not load"
        description="Discovery data is unavailable right now."
      />
    );
  }

  return (
    <div className="stack-lg">
      <section className="panel stack">
        <span className="eyebrow">Explore</span>
        <h1>Discover systems, canonical updates, and active debate.</h1>
        <p className="lede">
          Filters and ranking are still mocked, but the route structure matches the MVP spec.
        </p>
        <div className="chip-row">
          <span className="chip">hybrid</span>
          <span className="chip">canonical</span>
          <span className="chip">concept</span>
          <span className="chip">region</span>
          <span className="chip">high activity</span>
        </div>
      </section>

      <section className="stack">
        <h2>Trending systems</h2>
        <div className="card-grid">
          {systems.data?.map((system) => (
            <SystemCard key={system.id} system={system} />
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>Active communities</h2>
        <div className="card-grid two-up">
          {communities.data?.map((community) => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      </section>
    </div>
  );
}
