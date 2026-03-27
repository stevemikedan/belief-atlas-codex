import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AtlasGraphView } from "../components/AtlasGraphView";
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

const conceptTypes = new Set([
  "concept",
  "principle",
  "practice",
  "entity",
  "text",
  "value",
  "event",
  "person",
  "place",
  "interpretation",
]);
const claimTypes = new Set(["claim", "question", "objection"]);

export function SystemDetailPage({ section }: { section: keyof typeof labels }) {
  const { systemSlug = "" } = useParams();
  const system = useSystem(systemSlug);
  const me = useMe();
  const followSystem = useFollowSystem();
  const unfollowSystem = useUnfollowSystem();
  const [truthFilter, setTruthFilter] = useState("all");
  const [pageTypeFilter, setPageTypeFilter] = useState("all");
  const [selectedAtlasNodeId, setSelectedAtlasNodeId] = useState<string | null>(null);
  const data = system.data;

  const canonPageTypes = useMemo(() => {
    if (!data) {
      return [];
    }

    return Array.from(new Set(data.pageIndex.map((page) => page.pageType))).sort();
  }, [data]);

  const pageList = useMemo(() => {
    if (!data) {
      return [];
    }

    return data.pageIndex.filter((page) => {
      const matchesTruth = truthFilter === "all" || page.truthState === truthFilter;
      const matchesPageType = pageTypeFilter === "all" || page.pageType === pageTypeFilter;
      return matchesTruth && matchesPageType;
    });
  }, [data, pageTypeFilter, truthFilter]);

  const nodeList = useMemo(() => {
    if (!data) {
      return [];
    }

    const base =
      section === "concepts"
        ? data.nodeIndex.filter((node) => conceptTypes.has(node.nodeType))
        : section === "claims"
          ? data.nodeIndex.filter((node) => claimTypes.has(node.nodeType))
          : [];

    return base.filter((node) => truthFilter === "all" || node.truthState === truthFilter);
  }, [data, section, truthFilter]);

  const selectedAtlasNode = useMemo(() => {
    if (!data) {
      return null;
    }

    return (
      data.atlasGraph.nodes.find((node) => node.id === selectedAtlasNodeId) ??
      data.atlasGraph.nodes[0] ??
      null
    );
  }, [data, selectedAtlasNodeId]);

  const selectedAtlasEdges = useMemo(() => {
    if (!data || !selectedAtlasNode) {
      return [];
    }

    return data.atlasGraph.edges.filter(
      (edge) => edge.sourceId === selectedAtlasNode.id || edge.targetId === selectedAtlasNode.id,
    );
  }, [data, selectedAtlasNode]);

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
            <Link to={`/atlas?system=${data.slug}`} className="button button-secondary">
              Open atlas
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
          {section === "canon" ? (
            <>
              <p>
                Canonical pages are now browseable directly from the system route, with
                editorial status and truth-state visible before you open a page.
              </p>
              <div className="relationship-filters">
                <label className="field">
                  <span>Page type</span>
                  <select
                    aria-label="Filter canon by page type"
                    value={pageTypeFilter}
                    onChange={(event) => setPageTypeFilter(event.target.value)}
                  >
                    <option value="all">All page types</option>
                    {canonPageTypes.map((pageType) => (
                      <option key={pageType} value={pageType}>
                        {pageType}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Truth state</span>
                  <select
                    aria-label="Filter canon by truth state"
                    value={truthFilter}
                    onChange={(event) => setTruthFilter(event.target.value)}
                  >
                    <option value="all">All truth states</option>
                    <option value="canonical">canonical</option>
                    <option value="interpretive">interpretive</option>
                    <option value="contested">contested</option>
                    <option value="comparative">comparative</option>
                  </select>
                </label>
              </div>
              {pageList.length ? (
                pageList.map((page) => (
                  <div key={page.id} className="relationship-card">
                    <div className="card-header">
                      <strong>{page.title}</strong>
                      <TruthStateBadge truthState={page.truthState} />
                    </div>
                    <p className="muted">
                      {page.pageType} · {page.status} · Updated {page.updatedAt}
                    </p>
                    <div className="hero-actions">
                      <Link className="button button-secondary" to={`/pages/${page.slug}`}>
                        Open page
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p>No pages match the current canon filters.</p>
              )}
            </>
          ) : section === "debates" ? (
            <>
              <p>{sectionCopy(section, data)}</p>
              {data.debates.length ? (
                data.debates.map((debate) => (
                  <div key={debate.id} className="relationship-card">
                    <div className="card-header">
                      <strong>{debate.title}</strong>
                    </div>
                    <p>{debate.summary}</p>
                    <div className="hero-actions">
                      <Link className="button button-secondary" to={`/communities/${data.community.slug}`}>
                        Open community debate
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p>No structured debates are recorded for this system yet.</p>
              )}
            </>
          ) : section === "history" ? (
            <>
              <p>{sectionCopy(section, data)}</p>
              {data.history.length ? (
                data.history.map((entry) => (
                  <div key={entry.id} className="relationship-card">
                    <div className="card-header">
                      <strong>{entry.title}</strong>
                      <span className="muted">{entry.createdAt}</span>
                    </div>
                    <p>{entry.summary}</p>
                    <p className="muted">
                      {entry.eventType.replace("_", " ")} by {entry.actorDisplayName}
                    </p>
                    <div className="hero-actions">
                      <Link className="button button-secondary" to={entry.href}>
                        Open event target
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p>No revision or branch activity is recorded for this system yet.</p>
              )}
            </>
          ) : section === "atlas" ? (
            <>
              <p>{sectionCopy(section, data)}</p>
              {data.atlasGraph.nodes.length ? (
                <>
                  <AtlasGraphView
                    graph={data.atlasGraph}
                    selectedNodeId={selectedAtlasNode?.id ?? null}
                    layoutMode="system"
                    onSelectNode={setSelectedAtlasNodeId}
                  />
                  <div className="atlas-node-list" aria-label="System atlas node list">
                    {data.atlasGraph.nodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        className={`atlas-node-chip ${selectedAtlasNode?.id === node.id ? "active" : ""}`}
                        onClick={() => setSelectedAtlasNodeId(node.id)}
                      >
                        <strong>{node.label}</strong>
                        <span>{`${node.systemName} | ${node.nodeType} | ${node.truthState}`}</span>
                      </button>
                    ))}
                  </div>
                  {selectedAtlasNode ? (
                    <div className="relationship-card">
                      <div className="card-header">
                        <strong>{selectedAtlasNode.label}</strong>
                        {selectedAtlasNode.truthState === "unresolved" ? (
                          <span className="chip">unresolved</span>
                        ) : (
                          <TruthStateBadge truthState={selectedAtlasNode.truthState} />
                        )}
                      </div>
                      <p>{selectedAtlasNode.summary ?? "No summary available for this node yet."}</p>
                      <p className="muted">{selectedAtlasEdges.length} connected relationships in this scoped atlas view.</p>
                      <div className="hero-actions">
                        <Link className="button button-secondary" to={`/nodes/${selectedAtlasNode.id}`}>
                          Open node
                        </Link>
                        <Link className="button button-secondary" to={`/atlas?system=${data.slug}&node=${selectedAtlasNode.id}`}>
                          Open full atlas
                        </Link>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <p>No atlas nodes are available for this system yet.</p>
              )}
            </>
          ) : section === "community" ? (
            <>
              <p>{sectionCopy(section, data)}</p>
              <div className="relationship-card">
                <div className="card-header">
                  <strong>{data.community.title}</strong>
                </div>
                <p className="muted">{data.community.postCount} seeded posts</p>
                <div className="hero-actions">
                  <Link className="button button-secondary" to={`/communities/${data.community.slug}`}>
                    Open community
                  </Link>
                </div>
              </div>
            </>
          ) : section === "concepts" || section === "claims" ? (
            <>
              <p>{sectionCopy(section, data)}</p>
              <div className="relationship-filters">
                <label className="field">
                  <span>Truth state</span>
                  <select
                    aria-label={`Filter ${section} by truth state`}
                    value={truthFilter}
                    onChange={(event) => setTruthFilter(event.target.value)}
                  >
                    <option value="all">All truth states</option>
                    <option value="canonical">canonical</option>
                    <option value="interpretive">interpretive</option>
                    <option value="contested">contested</option>
                    <option value="comparative">comparative</option>
                  </select>
                </label>
              </div>
              {nodeList.length ? (
                nodeList.map((node) => (
                  <div key={node.id} className="relationship-card">
                    <div className="card-header">
                      <strong>{node.title}</strong>
                      <TruthStateBadge truthState={node.truthState} />
                    </div>
                    <p className="muted">{node.nodeType}</p>
                    {node.summary ? <p>{node.summary}</p> : null}
                    <div className="hero-actions">
                      <Link className="button button-secondary" to={`/nodes/${node.id}`}>
                        Open node
                      </Link>
                      <Link className="button button-secondary" to={`/atlas?system=${data.slug}&node=${node.id}`}>
                        Focus in atlas
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p>No nodes match the current filter for this section.</p>
              )}
            </>
          ) : (
            <p>{sectionCopy(section, data)}</p>
          )}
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

function sectionCopy(
  section: string,
  data: {
    originStory: string;
    governanceModel: string;
    debates: { title: string }[];
    atlasSnapshot: { label: string; value: string }[];
    community: { title: string; postCount: number };
  },
) {
  switch (section) {
    case "canon":
      return "Canonical pages and editorial summaries live here with revision history and truth-state visible at every level.";
    case "concepts":
      return "Concepts and practices are now browseable directly from the system route, with quick jumps back into the atlas.";
    case "claims":
      return "Claims, objections, and questions stay separated from broader concepts so contested assertions remain legible.";
    case "debates":
      return `Current debates include ${data.debates.map((item) => item.title).join(", ")}. This section connects interpretive claims to community discourse.`;
    case "history":
      return data.originStory;
    case "atlas":
      return `Atlas signals are currently summarized as ${data.atlasSnapshot.map((item) => `${item.label}: ${item.value}`).join("; ")}.`;
    case "community":
      return `${data.community.title} currently has ${data.community.postCount} seeded posts. This area separates discussion from canon while keeping them connected.`;
    default:
      return `Governance model: ${data.governanceModel}. This overview is the primary entry point into the worldview.`;
  }
}
