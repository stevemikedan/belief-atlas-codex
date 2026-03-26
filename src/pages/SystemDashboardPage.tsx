import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useMe, useSystems } from "../hooks/useBeliefAtlas";

export function SystemDashboardPage() {
  const { systemId = "" } = useParams();
  const me = useMe();
  const systems = useSystems();

  if (me.isLoading || systems.isLoading) {
    return (
      <LoadingState
        title="Loading system dashboard"
        description="Fetching stewardship context for this system."
      />
    );
  }

  if (me.isError || systems.isError || !me.data || !systems.data) {
    return (
      <ErrorState
        title="System dashboard unavailable"
        description="This stewardship workspace could not be loaded."
      />
    );
  }

  const system = systems.data.find((item) => item.id === systemId);
  const canSteward =
    me.data.user.platformRole === "admin" ||
    me.data.memberships.some(
      (membership) => membership.systemId === systemId && membership.role === "steward",
    );

  if (!system || !canSteward) {
    return (
      <ErrorState
        title="System dashboard unavailable"
        description="You do not have access to this system dashboard."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">System Dashboard</span>
        <h1>{system.name}</h1>
        <p className="lede">{system.subtitle}</p>
        <div className="hero-actions">
          <Link to={`/systems/${system.slug}`} className="button button-secondary">
            View system
          </Link>
          <Link to="/create/page" className="button button-primary">
            Create page
          </Link>
          <Link to="/create/node" className="button button-secondary">
            Create node
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel stack">
          <span className="eyebrow">Editorial Focus</span>
          <p>{system.description}</p>
          <p className="muted">Truth state: {system.truthState}</p>
        </div>
        <div className="panel stack">
          <span className="eyebrow">Quick Actions</span>
          <Link to={`/systems/${system.slug}/canon`} className="list-link">
            Review canonical surface
          </Link>
          <Link to={`/systems/${system.slug}/community`} className="list-link">
            Check community discussion
          </Link>
          <Link to="/dashboard/moderation" className="list-link">
            Open moderation queue
          </Link>
        </div>
      </div>
    </section>
  );
}
