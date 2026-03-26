import { Link } from "react-router-dom";
import { CommunityCard, SystemCard } from "../components/cards";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useCommunities, useFeaturedSystems } from "../hooks/useBeliefAtlas";

export function HomePage() {
  const featuredSystems = useFeaturedSystems();
  const communities = useCommunities();

  if (featuredSystems.isLoading || communities.isLoading) {
    return (
      <LoadingState
        title="Loading Belief Atlas"
        description="Pulling featured systems and community activity."
      />
    );
  }

  if (featuredSystems.isError || communities.isError) {
    return (
      <ErrorState
        title="Home could not load"
        description="Featured systems or communities are unavailable right now."
      />
    );
  }

  return (
    <div className="stack-lg">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Map living worldviews</span>
          <h1>Belief Atlas turns belief systems into navigable knowledge, debate, and geography.</h1>
          <p className="lede">
            Canon stays legible, community stays conversational, and relationships stay explorable.
          </p>
          <div className="hero-actions">
            <Link to="/explore" className="button button-primary">
              Explore systems
            </Link>
            <Link to="/create/system" className="button button-secondary">
              Create a system
            </Link>
          </div>
        </div>
        <div className="hero-atlas panel">
          <span className="eyebrow">Atlas Preview</span>
          <div className="atlas-grid">
            <div>
              <strong>North America</strong>
              <p>Affinity signal clusters around hybrid metaphysical communities.</p>
            </div>
            <div>
              <strong>South Asia</strong>
              <p>Historical annotation overlaps ritual lineages and interpretive branches.</p>
            </div>
            <div>
              <strong>Western Europe</strong>
              <p>Debate density is highest where comparative claims are actively revised.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="stack">
        <div className="section-heading">
          <h2>Featured systems</h2>
          <Link to="/systems">View all systems</Link>
        </div>
        <div className="card-grid">
          {featuredSystems.data?.systems.map((system) => (
            <SystemCard key={system.id} system={system} />
          ))}
        </div>
      </section>

      <section className="two-column">
        <div className="panel stack">
          <span className="eyebrow">How It Works</span>
          <h2>Separate canon from discourse without losing the relationship between them.</h2>
          <p>
            Each system has pages, concepts, claims, debates, and geography. Truth-state stays visible across every surface.
          </p>
        </div>
        <div className="stack">
          <div className="section-heading">
            <h2>Active communities</h2>
            <Link to="/communities">Browse communities</Link>
          </div>
          <div className="stack">
            {communities.data?.slice(0, 2).map((community) => (
              <CommunityCard key={community.id} community={community} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
