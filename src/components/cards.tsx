import { Link } from "react-router-dom";
import { CommunitySummary, SystemSummary } from "../lib/api";
import { TruthStateBadge } from "./TruthStateBadge";

export function SystemCard({ system }: { system: SystemSummary }) {
  return (
    <article className="card">
      <div className="card-header">
        <span className="eyebrow">{system.systemType}</span>
        <TruthStateBadge truthState={system.truthState} />
      </div>
      <h3>
        <Link to={`/systems/${system.slug}`}>{system.name}</Link>
      </h3>
      <p className="muted">{system.subtitle}</p>
      <p>{system.description}</p>
      <div className="chip-row">
        {system.featuredNodeTitles.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>
    </article>
  );
}

export function CommunityCard({ community }: { community: CommunitySummary }) {
  return (
    <article className="card">
      <div className="card-header">
        <span className="eyebrow">{community.scope}</span>
        <span className="stat">{community.postCount} posts</span>
      </div>
      <h3>
        <Link to={`/communities/${community.slug}`}>{community.title}</Link>
      </h3>
      <p>{community.description}</p>
    </article>
  );
}
