import { Link } from "react-router-dom";
import { CommunitySummary, SystemSummary } from "../lib/api";
import { TruthStateBadge } from "./TruthStateBadge";

export function SystemCard({ system }: { system: SystemSummary }) {
  return (
    <Link to={`/systems/${system.slug}`} className="card interactive-card">
      <div className="card-header">
        <span className="eyebrow">{system.systemType}</span>
        <TruthStateBadge truthState={system.truthState} />
      </div>
      <h3>{system.name}</h3>
      <p className="muted">{system.subtitle}</p>
      <p>{system.description}</p>
      <div className="chip-row">
        {system.featuredNodeTitles.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>
    </Link>
  );
}

export function CommunityCard({ community }: { community: CommunitySummary }) {
  return (
    <Link to={`/communities/${community.slug}`} className="card interactive-card">
      <div className="card-header">
        <span className="eyebrow">{community.scope}</span>
        <span className="stat">{community.postCount} posts</span>
      </div>
      <h3>{community.title}</h3>
      <p>{community.description}</p>
    </Link>
  );
}
