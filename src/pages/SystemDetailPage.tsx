import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { useFollowSystem, useMe, useSystem, useUnfollowSystem } from "../hooks/useBeliefAtlas";

const labels: Record<string, string> = {
  overview: "Overview",
  canon: "Canon",
  concepts: "Concepts",
  claims: "Claims",
  debates: "Debates",
  history: "History",
  atlas: "Atlas",
  community: "Community",
};

const sectionPaths: Record<string, string> = {
  overview: "",
  canon: "/canon",
  concepts: "/concepts",
  claims: "/claims",
  debates: "/debates",
  history: "/history",
  atlas: "/atlas",
  community: "/community",
};

export function SystemDetailPage({ section }: { section: keyof typeof labels }) {
  const { systemSlug = "" } = useParams();
  const system = useSystem(systemSlug);
  const me = useMe();
  const followSystem = useFollowSystem();
  const unfollowSystem = useUnfollowSystem();
  const data = system.data;

  if (system.isLoading) {
    return (
      <LoadingState
        title="Loading system"
        description="Fetching system overview, canon, community, and atlas context."
      />
    );
  }

  if (system.isError || !data) {
    return (
      <ErrorState
        title="System could not load"
        description="That system is missing or unavailable right now."
      />
    );
  }

  return (
    <div className="stack-lg">
      <section className="panel stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{data.systemType}</span>
            <h1>{data.name}</h1>
            <p className="muted">{data.subtitle}</p>
          </div>
          <TruthStateBadge truthState={data.truthState} />
        </div>
        <p className="lede">{data.canonicalSummary}</p>
        {me.data ? (
          <div className="hero-actions">
            <button
              type="button"
              className={data.viewerFollowing ? "button button-secondary" : "button button-primary"}
              onClick={async () => {
                if (data.viewerFollowing) {
                  await unfollowSystem.mutateAsync(data.id);
                } else {
                  await followSystem.mutateAsync(data.id);
                }
                await system.refetch();
              }}
              disabled={followSystem.isPending || unfollowSystem.isPending}
            >
              {data.viewerFollowing ? "Following" : "Follow system"}
            </button>
            <Link to={`/systems/${data.slug}/fork`} className="button button-secondary">
              Fork system
            </Link>
          </div>
        ) : null}
        <div className="stats-row">
          <div><strong>{data.stats.pages}</strong><span>Pages</span></div>
          <div><strong>{data.stats.nodes}</strong><span>Nodes</span></div>
          <div><strong>{data.stats.communities}</strong><span>Communities</span></div>
          <div><strong>{data.stats.followers}</strong><span>Followers</span></div>
        </div>
      </section>

      <nav className="subnav">
        {Object.entries(labels).map(([key, label]) => (
          <Link
            key={key}
            to={`/systems/${data.slug}${sectionPaths[key]}`}
            className={key === section ? "subnav-link active" : "subnav-link"}
          >
            {label}
          </Link>
        ))}
      </nav>

      <section className="content-grid">
        <div className="panel stack">
          <span className="eyebrow">{labels[section]}</span>
          <h2>{section === "overview" ? "System orientation" : `${labels[section]} surface`}</h2>
          <p>{sectionCopy(section, data)}</p>
        </div>

        <aside className="rail stack">
          <div className="panel stack">
            <span className="eyebrow">Featured Pages</span>
            {data.featuredPages.map((page) => (
              <Link key={page.slug} to={`/pages/${page.slug}`} className="list-link">
                <span>{page.title}</span>
                <TruthStateBadge truthState={page.truthState} />
              </Link>
            ))}
          </div>
          <div className="panel stack">
            <span className="eyebrow">Featured Nodes</span>
            {data.featuredNodes.map((node) => (
              <Link key={node.id} to={`/nodes/${node.id}`} className="list-link">
                <span>{node.title}</span>
                <TruthStateBadge truthState={node.truthState} />
              </Link>
            ))}
          </div>
          <div className="panel stack">
            <span className="eyebrow">Branches</span>
            {data.branches.length ? (
              data.branches.map((branch) => (
                <Link key={branch.systemId} to={`/systems/${branch.slug}`} className="list-link">
                  <span>{branch.name}</span>
                  <span className="muted">{branch.relationshipLabel}</span>
                </Link>
              ))
            ) : (
              <p className="muted">No child branches recorded yet.</p>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}

function sectionCopy(section: string, data: { originStory: string; governanceModel: string; debates: { title: string }[]; atlasSnapshot: { label: string; value: string }[]; community: { title: string; postCount: number } }) {
  switch (section) {
    case "canon":
      return "Canonical pages and editorial summaries will live here with revision history, publication state, and truth-state visible at every level.";
    case "concepts":
      return "Concept browsing will cluster nodes by type and relationship, starting with legible lists before introducing graph-heavy views.";
    case "claims":
      return "Claims will present contested, canonical, and comparative material side by side without collapsing their provenance.";
    case "debates":
      return `Current debates include ${data.debates.map((item) => item.title).join(", ")}. This section will connect interpretive claims to community discourse.`;
    case "history":
      return data.originStory;
    case "atlas":
      return `Atlas signals are currently summarized as ${data.atlasSnapshot.map((item) => `${item.label}: ${item.value}`).join("; ")}.`;
    case "community":
      return `${data.community.title} currently has ${data.community.postCount} seeded posts. This area will separate discussion from canon while keeping them connected.`;
    default:
      return `Governance model: ${data.governanceModel}. This overview is the primary entry point into the worldview.`;
  }
}
