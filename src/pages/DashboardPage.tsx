import { Link } from "react-router-dom";
import { useMe, useSystems } from "../hooks/useBeliefAtlas";
import { ErrorState, LoadingState } from "../components/QueryStates";

export function DashboardPage() {
  const me = useMe();
  const systems = useSystems();

  if (me.isLoading || systems.isLoading) {
    return (
      <LoadingState
        title="Loading dashboard"
        description="Pulling together your account and system workspace."
      />
    );
  }

  if (me.isError || systems.isError || !me.data || !systems.data) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        description="Your account workspace could not be loaded right now."
      />
    );
  }

  const stewardSystemIds = new Set(
    me.data.memberships
      .filter((membership) => membership.role === "steward")
      .map((membership) => membership.systemId),
  );

  const stewardedSystems = systems.data.filter((system) => stewardSystemIds.has(system.id));

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Dashboard</span>
        <h1>{me.data.profile.displayName}</h1>
        <p className="lede">
          Manage the systems you steward, create new canon pages, and keep discussion moving.
        </p>
        <div className="hero-actions">
          <Link to="/create/system" className="button button-primary">
            Create a system
          </Link>
          <Link to="/create/page" className="button button-secondary">
            Create a page
          </Link>
          <Link to="/create/node" className="button button-secondary">
            Create a node
          </Link>
          <Link to="/settings/profile" className="button button-secondary">
            Edit profile
          </Link>
          <Link to="/settings/privacy" className="button button-secondary">
            Privacy
          </Link>
          {me.data.user.platformRole === "admin" ? (
            <Link to="/dashboard/moderation" className="button button-secondary">
              Moderation queue
            </Link>
          ) : null}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel stack">
          <div className="section-heading">
            <h2>Your Stewarded Systems</h2>
            <span className="muted">{stewardedSystems.length} total</span>
          </div>
          {stewardedSystems.length ? (
            <div className="stack">
              {stewardedSystems.map((system) => (
                <Link key={system.id} to={`/dashboard/systems/${system.id}`} className="list-link">
                  <div>
                    <strong>{system.name}</strong>
                    <p className="muted">{system.subtitle}</p>
                  </div>
                  <span className="truth-badge canonical">Steward</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">
              You do not steward any systems yet. Start by creating one, then add pages and nodes
              from the creator tools.
            </p>
          )}
        </div>

        <div className="panel stack">
          <div className="section-heading">
            <h2>Account Snapshot</h2>
            <span className="truth-badge interpretive">{me.data.user.platformRole}</span>
          </div>
          <div className="stack">
            <div>
              <span className="eyebrow">Handle</span>
              <p>{me.data.profile.handle}</p>
            </div>
            <div>
              <span className="eyebrow">Email</span>
              <p>{me.data.user.email}</p>
            </div>
            <div>
              <span className="eyebrow">Geo Affinity</span>
              <p>{me.data.profile.allowGeoAffinity ? "Enabled" : "Disabled"}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
