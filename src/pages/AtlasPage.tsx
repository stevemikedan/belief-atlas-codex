import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { AtlasSummary } from "../lib/api";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useAtlas } from "../hooks/useBeliefAtlas";

const truthStateOptions = ["all", "canonical", "interpretive", "contested", "comparative"] as const;

export function AtlasPage() {
  const atlas = useAtlas();
  const [searchParams, setSearchParams] = useSearchParams();
  const [systemFilter, setSystemFilter] = useState(searchParams.get("system") ?? "all");
  const [truthStateFilter, setTruthStateFilter] = useState<(typeof truthStateOptions)[number]>(
    (searchParams.get("truth") as (typeof truthStateOptions)[number]) ?? "all",
  );
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(searchParams.get("node"));

  const graph = atlas.data?.graph;

  const filtered = useMemo(() => {
    if (!graph) {
      return null;
    }

    const normalizedQuery = query.trim().toLowerCase();
    const nodes = graph.nodes.filter((node) => {
      if (systemFilter !== "all" && node.systemSlug !== systemFilter) {
        return false;
      }

      if (truthStateFilter !== "all" && node.truthState !== truthStateFilter) {
        return false;
      }

      if (
        normalizedQuery &&
        !`${node.label} ${node.systemName} ${node.nodeType} ${node.summary ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery)
      ) {
        return false;
      }

      return true;
    });

    const nodeIds = new Set(nodes.map((node) => node.id));
    const edges = graph.edges.filter(
      (edge) => nodeIds.has(edge.sourceId) && nodeIds.has(edge.targetId),
    );

    const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? nodes[0] ?? null;
    const selectedEdges = selectedNode
      ? edges.filter(
          (edge) => edge.sourceId === selectedNode.id || edge.targetId === selectedNode.id,
        )
      : [];

    return { nodes, edges, selectedNode, selectedEdges };
  }, [graph, query, selectedNodeId, systemFilter, truthStateFilter]);

  if (atlas.isLoading) {
    return (
      <LoadingState
        title="Loading atlas"
        description="Fetching graph structure and geographic summary signals."
      />
    );
  }

  if (atlas.isError) {
    return (
      <ErrorState
        title="Atlas could not load"
        description="Atlas graph data is unavailable right now."
      />
    );
  }

  if (!atlas.data?.graph.nodes.length) {
    return (
      <EmptyState
        title="No atlas signals yet"
        description="Geo summaries and graph structure will appear here once systems have atlas data."
      />
    );
  }

  const selectedNode = filtered?.selectedNode ?? null;
  const relatedSystems = selectedNode
    ? Array.from(
        new Map(
          (filtered?.selectedEdges ?? [])
            .map((edge) => {
              const relatedNode =
                filtered?.nodes.find(
                  (node) =>
                    node.id === (edge.sourceId === selectedNode.id ? edge.targetId : edge.sourceId),
                ) ?? null;

              if (!relatedNode || relatedNode.systemSlug === selectedNode.systemSlug) {
                return null;
              }

              return [
                relatedNode.systemSlug,
                {
                  slug: relatedNode.systemSlug,
                  name: relatedNode.systemName,
                },
              ] as const;
            })
            .filter(
              (
                entry,
              ): entry is readonly [string, { slug: string; name: string }] => entry !== null,
            ),
        ).values(),
      )
    : [];

  function syncAtlasParams(next: {
    system?: string;
    truth?: string;
    q?: string;
    node?: string | null;
  }) {
    const params = new URLSearchParams(searchParams);

    if (next.system !== undefined) {
      next.system === "all" ? params.delete("system") : params.set("system", next.system);
    }
    if (next.truth !== undefined) {
      next.truth === "all" ? params.delete("truth") : params.set("truth", next.truth);
    }
    if (next.q !== undefined) {
      next.q ? params.set("q", next.q) : params.delete("q");
    }
    if (next.node !== undefined) {
      next.node ? params.set("node", next.node) : params.delete("node");
    }

    setSearchParams(params, { replace: true });
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Atlas</span>
        <h1>Trace beliefs across systems, relationships, and geographic context.</h1>
        <p className="lede">
          The atlas now renders a live relationship graph: filter it, inspect a node, and follow
          how concepts bridge systems.
        </p>
      </div>

      <div className="card-grid">
        <article className="card">
          <span className="eyebrow">Systems</span>
          <strong>{atlas.data.graph.totals.systems}</strong>
          <p>Belief systems currently represented in the atlas network.</p>
        </article>
        <article className="card">
          <span className="eyebrow">Nodes</span>
          <strong>{atlas.data.graph.totals.nodes}</strong>
          <p>Concepts, claims, and practices available for graph exploration.</p>
        </article>
        <article className="card">
          <span className="eyebrow">Relationships</span>
          <strong>{atlas.data.graph.totals.edges}</strong>
          <p>Edges connecting concepts within and across systems.</p>
        </article>
        <article className="card">
          <span className="eyebrow">Cross-System</span>
          <strong>{atlas.data.graph.totals.crossSystemEdges}</strong>
          <p>Links that bridge belief systems rather than staying internal.</p>
        </article>
      </div>

      <div className="panel stack">
        <div className="atlas-toolbar">
          <label className="field">
            <span>Search nodes</span>
            <input
              aria-label="Search atlas nodes"
              value={query}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                syncAtlasParams({ q: next });
              }}
              placeholder="Recursive selfhood, reciprocity, ritual..."
            />
          </label>
          <label className="field">
            <span>System</span>
            <select
              aria-label="Filter atlas by system"
              value={systemFilter}
              onChange={(event) => {
                const next = event.target.value;
                setSystemFilter(next);
                syncAtlasParams({ system: next });
              }}
            >
              <option value="all">All systems</option>
              {atlas.data.graph.systems.map((system) => (
                <option key={system.id} value={system.slug}>
                  {system.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Truth state</span>
            <select
              aria-label="Filter atlas by truth state"
              value={truthStateFilter}
              onChange={(event) => {
                const next = event.target.value as (typeof truthStateOptions)[number];
                setTruthStateFilter(next);
                syncAtlasParams({ truth: next });
              }}
            >
              {truthStateOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "all" ? "All truth states" : option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="atlas-system-legend" aria-label="Atlas systems">
          {atlas.data.graph.systems.map((system) => (
            <button
              key={system.id}
              type="button"
              className={`system-pill ${systemFilter === system.slug ? "active" : ""}`}
              onClick={() => {
                const next = systemFilter === system.slug ? "all" : system.slug;
                setSystemFilter(next);
                syncAtlasParams({ system: next });
              }}
            >
              <span
                className="system-pill-swatch"
                style={{ backgroundColor: system.color }}
                aria-hidden="true"
              />
              {system.name}
              <small>{system.nodeCount} nodes</small>
            </button>
          ))}
        </div>
      </div>

      <div className="atlas-layout">
        <div className="panel stack atlas-graph-shell">
          <div className="atlas-graph-header">
            <div>
              <span className="eyebrow">Graph View</span>
              <h2>Relationship map</h2>
            </div>
            <p>{filtered?.nodes.length ?? 0} visible nodes</p>
          </div>

          {filtered && filtered.nodes.length > 0 ? (
            <AtlasGraph
              atlas={atlas.data}
              nodes={filtered.nodes}
              edges={filtered.edges}
              selectedNodeId={selectedNode?.id ?? null}
              onSelectNode={(nodeId) => {
                setSelectedNodeId(nodeId);
                syncAtlasParams({ node: nodeId });
              }}
            />
          ) : (
            <EmptyState
              title="No matching nodes"
              description="Try a broader search or clear one of the atlas filters."
            />
          )}

          <div className="atlas-node-list" aria-label="Atlas node list">
            {filtered?.nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                className={`atlas-node-chip ${selectedNode?.id === node.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedNodeId(node.id);
                  syncAtlasParams({ node: node.id });
                }}
              >
                <strong>{node.label}</strong>
                <span>{`${node.systemName} | ${node.nodeType} | ${node.truthState}`}</span>
              </button>
            ))}
          </div>
        </div>

        <aside className="panel stack atlas-inspector">
          {selectedNode ? (
            <>
              <span className="eyebrow">Selected Node</span>
              <h2>{selectedNode.label}</h2>
              <p>{selectedNode.summary ?? "No summary available for this node yet."}</p>
              <div className="stats-row">
                <div>
                  <small>System</small>
                  <strong>{selectedNode.systemName}</strong>
                </div>
                <div>
                  <small>Type</small>
                  <strong>{selectedNode.nodeType}</strong>
                </div>
                <div>
                  <small>Truth State</small>
                  <strong>{selectedNode.truthState}</strong>
                </div>
                <div>
                  <small>Degree</small>
                  <strong>{selectedNode.degree}</strong>
                </div>
              </div>

              <div className="stack">
                <h3>Connected relationships</h3>
                {filtered?.selectedEdges.length ? (
                  filtered.selectedEdges.map((edge) => {
                    const otherNode =
                      filtered.nodes.find(
                        (node) =>
                          node.id ===
                          (edge.sourceId === selectedNode.id ? edge.targetId : edge.sourceId),
                      ) ?? null;

                    return (
                      <div key={edge.id} className="list-link">
                        <strong>{edge.relationship.replace(/_/g, " ")}</strong>
                        <p>
                          {otherNode && otherNode.id !== selectedNode.id
                            ? `${selectedNode.label} <-> ${otherNode.label}`
                            : selectedNode.label}
                        </p>
                        {edge.crossSystem ? <span className="chip">Cross-system</span> : null}
                      </div>
                    );
                  })
                ) : (
                  <p>No visible relationships for the current filter set.</p>
                )}
              </div>

              <Link className="button button-primary" to={`/nodes/${selectedNode.id}`}>
                Open node detail
              </Link>
              <Link
                className="button button-secondary"
                to={`/atlas?system=${selectedNode.systemSlug}&node=${selectedNode.id}`}
              >
                Focus in atlas
              </Link>
              {relatedSystems.length ? (
                <div className="stack">
                  <h3>Compare across systems</h3>
                  {relatedSystems.map((system) => (
                    <Link
                      key={system.slug}
                      className="button button-secondary"
                      to={`/compare?left=${selectedNode.systemSlug}&right=${system.slug}`}
                    >
                      Compare {selectedNode.systemName} to {system.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              title="No node selected"
              description="Pick a visible node from the graph or the node list to inspect it."
            />
          )}
        </aside>
      </div>

      <div className="card-grid three-up">
        {atlas.data.highlights.map((item) => (
          <article key={`${item.region}-${item.signal}`} className="card">
            <div className="card-header">
              <span className="eyebrow">{item.region}</span>
              <span className="chip">{item.provenance}</span>
            </div>
            <p>{item.signal}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AtlasGraph({
  atlas,
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: {
  atlas: AtlasSummary;
  nodes: AtlasSummary["graph"]["nodes"];
  edges: AtlasSummary["graph"]["edges"];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);

  return (
    <svg viewBox="0 0 100 100" className="atlas-graph" role="img" aria-label="Belief Atlas graph">
      <rect x="0" y="0" width="100" height="100" rx="4" className="atlas-graph-bg" />
      {atlas.graph.systems.map((system) => {
        const systemNodes = nodes.filter((node) => node.systemId === system.id);
        if (!systemNodes.length) {
          return null;
        }

        const x = Math.min(...systemNodes.map((node) => node.x)) - 7;
        const width = Math.max(...systemNodes.map((node) => node.x)) - x + 7;

        return (
          <g key={system.id}>
            <rect
              x={x}
              y="6"
              width={width}
              height="88"
              rx="6"
              fill={system.color}
              opacity="0.08"
            />
            <text x={x + 2} y="12" className="atlas-graph-label">
              {system.name}
            </text>
          </g>
        );
      })}

      {edges.map((edge) => {
        const source = nodeMap.get(edge.sourceId);
        const target = nodeMap.get(edge.targetId);
        if (!source || !target) {
          return null;
        }

        const active =
          selectedNodeId === null ||
          edge.sourceId === selectedNodeId ||
          edge.targetId === selectedNodeId;

        return (
          <line
            key={edge.id}
            x1={source.x}
            y1={source.y}
            x2={target.x}
            y2={target.y}
            className={`atlas-edge ${edge.crossSystem ? "cross-system" : ""} ${active ? "active" : ""}`}
          />
        );
      })}

      {nodes.map((node) => (
        <g
          key={node.id}
          className={`atlas-node ${selectedNodeId === node.id ? "active" : ""}`}
          onClick={() => onSelectNode(node.id)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelectNode(node.id);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Select ${node.label}`}
        >
          <circle
            cx={node.x}
            cy={node.y}
            r={4 + Math.min(node.degree, 4)}
            className={`atlas-node-dot ${node.truthState}`}
          />
          <text x={node.x} y={node.y - 7} textAnchor="middle" className="atlas-node-text">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
