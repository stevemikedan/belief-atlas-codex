import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useProfile, useSystems } from "../hooks/useBeliefAtlas";

export function ProfilePage() {
  const { handle = "" } = useParams();
  const profile = useProfile(handle);
  const systems = useSystems();

  if (profile.isLoading || systems.isLoading) {
    return <LoadingState title="Loading profile" description="Fetching public profile details and stewarded systems." />;
  }

  if (profile.isError || systems.isError || !profile.data || !systems.data) {
    return <ErrorState title="Profile unavailable" description="That profile could not be loaded." />;
  }

  const stewardSystemIds = new Set(
    profile.data.memberships.filter((membership) => membership.role === "steward").map((membership) => membership.systemId),
  );
  const stewardedSystems = systems.data.filter((system) => stewardSystemIds.has(system.id));

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Profile</span>
        <h1>{profile.data.displayName}</h1>
        <p className="muted">@{profile.data.handle}</p>
        <p>{profile.data.bio || "No public bio yet."}</p>
      </div>
      <div className="panel stack">
        <div className="section-heading">
          <h2>Stewarded Systems</h2>
          <span className="muted">{steweredCountLabel(stewardedSystems.length)}</span>
        </div>
        {stewardedSystems.length ? (
          stewardedSystems.map((system) => (
            <Link key={system.id} to={`/systems/${system.slug}`} className="list-link">
              <div>
                <strong>{system.name}</strong>
                <p className="muted">{system.subtitle}</p>
              </div>
              <span className="truth-badge canonical">Steward</span>
            </Link>
          ))
        ) : (
          <p className="muted">This user is not currently listed as a steward on any public systems.</p>
        )}
      </div>
    </section>
  );
}

function steweredCountLabel(count: number) {
  return `${count} ${count === 1 ? "system" : "systems"}`;
}
