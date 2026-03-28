import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { AtlasGraphView } from "../components/AtlasGraphView";
import { useAtlas, useCreateLink, useDeleteLink, useMe, useSearch, useUpdateLink } from "../hooks/useBeliefAtlas";

const truthStateOptions = ["all", "canonical", "interpretive", "contested", "comparative"] as const;
const relationshipOptions = [
  "supports",
  "contradicts",
  "derives_from",
  "analogous_to",
  "expands_on",
  "depends_on",
  "part_of",
  "branch_of",
  "critiques",
  "influenced_by",
  "geographically_associated_with",
  "historically_associated_with",
] as const;
const routeModeOptions = ["shortest", "strongest"] as const;
const edgeScopeOptions = ["all", "cross-system", "internal"] as const;
const pathConstraintOptions = [
  "all",
  "affirming",
  "critical",
  "analogical",
  "structural",
  "contextual",
] as const;
const presetStorageKey = "belief-atlas:saved-views";
const contradictionPresetStorageKey = "belief-atlas:saved-contradictions";

type SavedAtlasPreset = {
  name: string;
  params: string;
};

type SavedContradictionPreset = {
  name: string;
  params: string;
};

type AtlasPathResult = {
  nodeIds: string[];
  edgeIds: string[];
  steps: {
    edgeId: string;
    fromId: string;
    fromLabel: string;
    toId: string;
    toLabel: string;
    relationship: string;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[];
  score: number;
  explanation: {
    summary: string;
    strengthSummary: string;
    scopeSummary: string;
    constraintSummary: string;
    reading: string[];
  };
  targetLabel: string;
};

export function AtlasPage() {
  const atlas = useAtlas();
  const me = useMe();
  const createLink = useCreateLink();
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();
  const [searchParams, setSearchParams] = useSearchParams();
  const [systemFilter, setSystemFilter] = useState(searchParams.get("system") ?? "all");
  const [truthStateFilter, setTruthStateFilter] = useState<(typeof truthStateOptions)[number]>(
    (searchParams.get("truth") as (typeof truthStateOptions)[number]) ?? "all",
  );
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(searchParams.get("node"));
  const [relationshipSearchTerm, setRelationshipSearchTerm] = useState("");
  const [targetNodeId, setTargetNodeId] = useState("");
  const [relationshipType, setRelationshipType] =
    useState<(typeof relationshipOptions)[number]>("supports");
  const [relationshipRationale, setRelationshipRationale] = useState("");
  const [relationshipWeight, setRelationshipWeight] = useState("");
  const [relationshipConfidence, setRelationshipConfidence] = useState("");
  const [relationshipError, setRelationshipError] = useState<string | null>(null);
  const [directionFilter, setDirectionFilter] = useState<"all" | "outgoing" | "incoming">("all");
  const [layoutMode, setLayoutMode] = useState<"system" | "cluster">(
    searchParams.get("layout") === "cluster" ? "cluster" : "system",
  );
  const [editingEdgeId, setEditingEdgeId] = useState<string | null>(null);
  const [editingRelationshipType, setEditingRelationshipType] =
    useState<(typeof relationshipOptions)[number]>("supports");
  const [editingRationale, setEditingRationale] = useState("");
  const [editingWeight, setEditingWeight] = useState("");
  const [editingConfidence, setEditingConfidence] = useState("");
  const [editingError, setEditingError] = useState<string | null>(null);
  const [pathTargetNodeId, setPathTargetNodeId] = useState("");
  const [systemTensionTargetSlug, setSystemTensionTargetSlug] = useState("");
  const [edgeTypeFilter, setEdgeTypeFilter] = useState(searchParams.get("edgeType") ?? "all");
  const [edgeScopeFilter, setEdgeScopeFilter] = useState<"all" | "cross-system" | "internal">(
    (searchParams.get("edgeScope") as "all" | "cross-system" | "internal") ?? "all",
  );
  const [minimumWeight, setMinimumWeight] = useState(searchParams.get("minWeight") ?? "0");
  const [minimumConfidence, setMinimumConfidence] = useState(searchParams.get("minConfidence") ?? "0");
  const [routeMode, setRouteMode] = useState<(typeof routeModeOptions)[number]>(
    (searchParams.get("route") as (typeof routeModeOptions)[number]) ?? "shortest",
  );
  const [pathConstraint, setPathConstraint] = useState<(typeof pathConstraintOptions)[number]>(
    (searchParams.get("pathRel") as (typeof pathConstraintOptions)[number]) ?? "all",
  );
  const [savedViews, setSavedViews] = useState<SavedAtlasPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [savedContradictionViews, setSavedContradictionViews] = useState<SavedContradictionPreset[]>([]);
  const [contradictionPresetName, setContradictionPresetName] = useState("");
  const relationshipSearch = useSearch(relationshipSearchTerm);

  useEffect(() => {
    setSystemFilter(searchParams.get("system") ?? "all");
    setTruthStateFilter(
      (searchParams.get("truth") as (typeof truthStateOptions)[number]) ?? "all",
    );
    setQuery(searchParams.get("q") ?? "");
    setSelectedNodeId(searchParams.get("node"));
    setLayoutMode(searchParams.get("layout") === "cluster" ? "cluster" : "system");
    setEdgeTypeFilter(searchParams.get("edgeType") ?? "all");
    setEdgeScopeFilter(
      (searchParams.get("edgeScope") as "all" | "cross-system" | "internal") ?? "all",
    );
    setMinimumWeight(searchParams.get("minWeight") ?? "0");
    setMinimumConfidence(searchParams.get("minConfidence") ?? "0");
    setRouteMode(
      (searchParams.get("route") as (typeof routeModeOptions)[number]) ?? "shortest",
    );
    setPathConstraint(
      (searchParams.get("pathRel") as (typeof pathConstraintOptions)[number]) ?? "all",
    );
    setPathTargetNodeId(searchParams.get("target") ?? "");
  }, [searchParams]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      const raw = window.localStorage.getItem(presetStorageKey);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as SavedAtlasPreset[];
      setSavedViews(Array.isArray(parsed) ? parsed : []);
    } catch {
      setSavedViews([]);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      const raw = window.localStorage.getItem(contradictionPresetStorageKey);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as SavedContradictionPreset[];
      setSavedContradictionViews(Array.isArray(parsed) ? parsed : []);
    } catch {
      setSavedContradictionViews([]);
    }
  }, []);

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
    const edges = graph.edges.filter((edge) => {
      if (!nodeIds.has(edge.sourceId) || !nodeIds.has(edge.targetId)) {
        return false;
      }

      if (edgeTypeFilter !== "all" && edge.relationship !== edgeTypeFilter) {
        return false;
      }

      if (edgeScopeFilter === "cross-system" && !edge.crossSystem) {
        return false;
      }

      if (edgeScopeFilter === "internal" && edge.crossSystem) {
        return false;
      }

      if (Number(minimumWeight) > 0 && (edge.weight ?? 0) < Number(minimumWeight)) {
        return false;
      }

      if (Number(minimumConfidence) > 0 && (edge.confidence ?? 0) < Number(minimumConfidence)) {
        return false;
      }

      return true;
    });

    const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? nodes[0] ?? null;
    const selectedEdges = selectedNode
      ? edges.filter(
          (edge) => edge.sourceId === selectedNode.id || edge.targetId === selectedNode.id,
        )
      : [];

    return { nodes, edges, selectedNode, selectedEdges };
  }, [
    edgeScopeFilter,
    edgeTypeFilter,
    graph,
    minimumConfidence,
    minimumWeight,
    query,
    selectedNodeId,
    systemFilter,
    truthStateFilter,
  ]);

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
  const availableTargets = relationshipSearch.data?.nodes.filter((node) => node.id !== selectedNode?.id) ?? [];
  const visibleSelectedEdges = selectedNode
    ? (filtered?.selectedEdges ?? []).filter((edge) => {
        if (directionFilter === "outgoing") {
          return edge.sourceId === selectedNode.id;
        }
        if (directionFilter === "incoming") {
          return edge.targetId === selectedNode.id;
        }
        return true;
      })
    : [];
  const authorableEdges = selectedNode
    ? visibleSelectedEdges.filter((edge) => edge.sourceId === selectedNode.id)
    : [];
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
  const traceableTargets = selectedNode
    ? (filtered?.nodes ?? []).filter((node) => node.id !== selectedNode.id)
    : [];
  const tracedPath = selectedNode
    ? findPathBetweenNodes(
        filtered?.nodes ?? [],
        filtered?.edges ?? [],
        selectedNode.id,
        pathTargetNodeId,
        routeMode,
        pathConstraint,
      )
    : null;
  const tensionSignals = selectedNode
    ? analyzeTensionSignals(selectedNode.id, filtered?.nodes ?? [], filtered?.selectedEdges ?? [], tracedPath)
    : null;
  const visibleOtherSystems = selectedNode
    ? Array.from(
        new Map(
          (filtered?.nodes ?? [])
            .filter((node) => node.systemSlug !== selectedNode.systemSlug)
            .map((node) => [node.systemSlug, { slug: node.systemSlug, name: node.systemName }] as const),
        ).values(),
      )
    : [];
  const activeSystemTensionTargetSlug =
    systemTensionTargetSlug &&
    visibleOtherSystems.some((system) => system.slug === systemTensionTargetSlug)
      ? systemTensionTargetSlug
      : visibleOtherSystems[0]?.slug ?? "";
  const contradictionRoutes =
    selectedNode && activeSystemTensionTargetSlug
      ? findBestSystemContradictionRoutes(
          filtered?.nodes ?? [],
          filtered?.edges ?? [],
          selectedNode.id,
          activeSystemTensionTargetSlug,
        )
      : null;
  const systemTensionSummary = buildSystemTensionSummary(
    atlas.data.graph.systems,
    filtered?.nodes ?? [],
    filtered?.edges ?? [],
  );
  const contradictionHeat = buildContradictionHeatMap(filtered?.nodes ?? [], filtered?.edges ?? []);
  const shareableUrl =
    typeof window === "undefined"
      ? `/atlas?${searchParams.toString()}`
      : `${window.location.origin}/atlas${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  function syncAtlasParams(next: {
    system?: string;
    truth?: string;
    q?: string;
    node?: string | null;
    layout?: "system" | "cluster";
    edgeType?: string;
    edgeScope?: "all" | "cross-system" | "internal";
    minWeight?: string;
    minConfidence?: string;
    route?: (typeof routeModeOptions)[number];
    pathRel?: (typeof pathConstraintOptions)[number];
    target?: string | null;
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
    if (next.layout !== undefined) {
      next.layout === "system" ? params.delete("layout") : params.set("layout", next.layout);
    }
    if (next.edgeType !== undefined) {
      next.edgeType === "all" ? params.delete("edgeType") : params.set("edgeType", next.edgeType);
    }
    if (next.edgeScope !== undefined) {
      next.edgeScope === "all" ? params.delete("edgeScope") : params.set("edgeScope", next.edgeScope);
    }
    if (next.minWeight !== undefined) {
      next.minWeight === "0" ? params.delete("minWeight") : params.set("minWeight", next.minWeight);
    }
    if (next.minConfidence !== undefined) {
      next.minConfidence === "0"
        ? params.delete("minConfidence")
        : params.set("minConfidence", next.minConfidence);
    }
    if (next.route !== undefined) {
      next.route === "shortest" ? params.delete("route") : params.set("route", next.route);
    }
    if (next.pathRel !== undefined) {
      next.pathRel === "all" ? params.delete("pathRel") : params.set("pathRel", next.pathRel);
    }
    if (next.target !== undefined) {
      next.target ? params.set("target", next.target) : params.delete("target");
    }

    setSearchParams(params, { replace: true });
  }

  function saveCurrentView() {
    const trimmedName = presetName.trim();
    if (!trimmedName || typeof window === "undefined") {
      return;
    }

    const nextPresets = [
      { name: trimmedName, params: searchParams.toString() },
      ...savedViews.filter((preset) => preset.name !== trimmedName),
    ].slice(0, 8);

    window.localStorage.setItem(presetStorageKey, JSON.stringify(nextPresets));
    setSavedViews(nextPresets);
    setPresetName("");
  }

  function applySavedView(paramsString: string) {
    setSearchParams(new URLSearchParams(paramsString), { replace: false });
  }

  function saveContradictionInvestigation() {
    const trimmedName = contradictionPresetName.trim();
    if (
      !trimmedName ||
      typeof window === "undefined" ||
      !selectedNode ||
      !activeSystemTensionTargetSlug
    ) {
      return;
    }

    const params = new URLSearchParams(searchParams);
    params.set("node", selectedNode.id);
    params.set("pathRel", "critical");

    const nextPresets = [
      { name: trimmedName, params: params.toString() },
      ...savedContradictionViews.filter((preset) => preset.name !== trimmedName),
    ].slice(0, 8);

    window.localStorage.setItem(contradictionPresetStorageKey, JSON.stringify(nextPresets));
    setSavedContradictionViews(nextPresets);
    setContradictionPresetName("");
  }

  async function onCreateRelationship(event: FormEvent) {
    event.preventDefault();

    if (!selectedNode) {
      return;
    }

    setRelationshipError(null);

    if (!targetNodeId) {
      setRelationshipError("Choose a target node before creating a relationship.");
      return;
    }

    try {
      await createLink.mutateAsync({
        sourceNodeId: selectedNode.id,
        targetNodeId,
        relationship: relationshipType,
        rationale: relationshipRationale,
        weight: relationshipWeight ? Number(relationshipWeight) : null,
        confidence: relationshipConfidence ? Number(relationshipConfidence) : null,
      });
      setRelationshipSearchTerm("");
      setTargetNodeId("");
      setRelationshipRationale("");
      setRelationshipWeight("");
      setRelationshipConfidence("");
      await atlas.refetch();
    } catch (error) {
      setRelationshipError(error instanceof Error ? error.message : "Unable to create relationship.");
    }
  }

  async function onUpdateRelationship(event: FormEvent) {
    event.preventDefault();
    if (!selectedNode || !editingEdgeId) {
      return;
    }

    setEditingError(null);

    try {
      await updateLink.mutateAsync({
        linkId: editingEdgeId,
        sourceNodeId: selectedNode.id,
        relationship: editingRelationshipType,
        rationale: editingRationale,
        weight: editingWeight ? Number(editingWeight) : null,
        confidence: editingConfidence ? Number(editingConfidence) : null,
      });
      setEditingEdgeId(null);
      setEditingRationale("");
      setEditingWeight("");
      setEditingConfidence("");
      await atlas.refetch();
    } catch (error) {
      setEditingError(error instanceof Error ? error.message : "Unable to update relationship.");
    }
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
          <label className="field">
            <span>Layout</span>
            <select
              aria-label="Choose atlas layout"
              value={layoutMode}
              onChange={(event) => {
                const next = event.target.value as "system" | "cluster";
                setLayoutMode(next);
                syncAtlasParams({ layout: next });
              }}
            >
              <option value="system">System bands</option>
              <option value="cluster">Cluster islands</option>
            </select>
          </label>
        </div>

        <div className="atlas-filter-grid">
          <label className="field">
            <span>Relationship type</span>
            <select
              aria-label="Filter atlas by relationship type"
              value={edgeTypeFilter}
              onChange={(event) => {
                const next = event.target.value;
                setEdgeTypeFilter(next);
                syncAtlasParams({ edgeType: next, target: null });
              }}
            >
              <option value="all">All relationships</option>
              {relationshipOptions.map((option) => (
                <option key={option} value={option}>
                  {option.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Edge scope</span>
            <select
              aria-label="Filter atlas by edge scope"
              value={edgeScopeFilter}
              onChange={(event) => {
                const next = event.target.value as "all" | "cross-system" | "internal";
                setEdgeScopeFilter(next);
                syncAtlasParams({ edgeScope: next, target: null });
              }}
            >
              {edgeScopeOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "all"
                    ? "All edges"
                    : option === "cross-system"
                      ? "Cross-system only"
                      : "Internal only"}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Minimum weight</span>
            <select
              aria-label="Filter atlas by minimum relationship weight"
              value={minimumWeight}
              onChange={(event) => {
                const next = event.target.value;
                setMinimumWeight(next);
                syncAtlasParams({ minWeight: next, target: null });
              }}
            >
              <option value="0">Any weight</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5 only</option>
            </select>
          </label>
          <label className="field">
            <span>Minimum confidence</span>
            <select
              aria-label="Filter atlas by minimum relationship confidence"
              value={minimumConfidence}
              onChange={(event) => {
                const next = event.target.value;
                setMinimumConfidence(next);
                syncAtlasParams({ minConfidence: next, target: null });
              }}
            >
              <option value="0">Any confidence</option>
              <option value="0.25">25%+</option>
              <option value="0.5">50%+</option>
              <option value="0.75">75%+</option>
              <option value="0.9">90%+</option>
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

      <div className="card-grid three-up">
        <article className="card">
          <span className="eyebrow">Bridge Nodes</span>
          {atlas.data.graph.analytics?.bridgeNodes?.length ? (
            atlas.data.graph.analytics.bridgeNodes.slice(0, 3).map((node) => (
              <p key={node.id}>
                <strong>{node.label}</strong> links {node.crossSystemDegree} cross-system edge
                {node.crossSystemDegree === 1 ? "" : "s"}.
              </p>
            ))
          ) : (
            <p>No bridge nodes yet.</p>
          )}
        </article>
        <article className="card">
          <span className="eyebrow">Influential Nodes</span>
          {(atlas.data.graph.analytics?.influentialNodes ?? []).slice(0, 3).map((node) => (
            <p key={node.id}>
              <strong>{node.label}</strong> has degree {node.degree} in {node.systemName}.
            </p>
          ))}
        </article>
        <article className="card">
          <span className="eyebrow">Clusters</span>
          {(atlas.data.graph.analytics?.clusters ?? []).map((cluster) => (
            <p key={cluster.clusterKey}>
              <strong>{cluster.clusterLabel}</strong> holds {cluster.nodeCount} node
              {cluster.nodeCount === 1 ? "" : "s"} with average degree {cluster.averageDegree}.
            </p>
          ))}
        </article>
        <article className="card">
          <span className="eyebrow">System Tensions</span>
          {systemTensionSummary.length ? (
            <div className="stack" aria-label="Atlas system tensions">
              {systemTensionSummary.map((system) => (
                <div key={system.systemId} className="relationship-card tension-card">
                  <strong>{system.systemName}</strong>
                  <p>
                    {system.totalCriticalEdges} visible contradiction or critique
                    {system.totalCriticalEdges === 1 ? "" : "s"}.
                  </p>
                  <p>
                    Cross-system {system.crossSystemCriticalEdges} | Internal {system.internalCriticalEdges}
                  </p>
                  <p>
                    Top pressure point: <strong>{system.topPressuredNodeLabel}</strong> ({system.topPressuredNodeCount})
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>No visible contradiction or critique edges are active in this view.</p>
          )}
        </article>
      </div>

      <div className="atlas-layout">
        <div className="panel stack atlas-graph-shell">
          <div className="atlas-graph-header">
            <div>
              <span className="eyebrow">Graph View</span>
              <h2>Relationship map</h2>
            </div>
            <div className="stack-xs atlas-graph-meta">
              <p>{filtered?.nodes.length ?? 0} visible nodes</p>
              <small>
                {layoutMode === "system"
                  ? "System bands show internal vs cross-system edges."
                  : "Cluster islands group claims, practices, and anchors together."}
              </small>
            </div>
          </div>

          {filtered && filtered.nodes.length > 0 ? (
            <AtlasGraphView
              graph={{ ...atlas.data.graph, nodes: filtered.nodes, edges: filtered.edges }}
              selectedNodeId={selectedNode?.id ?? null}
              layoutMode={layoutMode}
              onSelectNode={(nodeId) => {
                setSelectedNodeId(nodeId);
                syncAtlasParams({ node: nodeId });
              }}
              highlightedNodeIds={tracedPath?.nodeIds ?? []}
              highlightedEdgeIds={tracedPath?.edgeIds ?? []}
              tensionNodeStrength={contradictionHeat.nodeStrength}
              tensionEdgeIds={contradictionHeat.edgeIds}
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
                <div>
                  <small>Cross-System</small>
                  <strong>{selectedNode.crossSystemDegree ?? 0}</strong>
                </div>
                <div>
                  <small>Cluster</small>
                  <strong>{selectedNode.clusterLabel ?? "Unclustered"}</strong>
                </div>
              </div>

              <div className="stack">
                <h3>Connected relationships</h3>
                <label className="field">
                  <span>Direction</span>
                  <select
                    aria-label="Filter selected relationships by direction"
                    value={directionFilter}
                    onChange={(event) =>
                      setDirectionFilter(event.target.value as "all" | "outgoing" | "incoming")
                    }
                  >
                    <option value="all">All directions</option>
                    <option value="outgoing">Outgoing only</option>
                    <option value="incoming">Incoming only</option>
                  </select>
                </label>
                {visibleSelectedEdges.length ? (
                  visibleSelectedEdges.map((edge) => {
                    const otherNode =
                      filtered?.nodes.find(
                        (node) =>
                          node.id ===
                          (edge.sourceId === selectedNode.id ? edge.targetId : edge.sourceId),
                      ) ?? null;

                    return (
                      <div key={edge.id} className="list-link">
                        <strong>{edge.relationship.replace(/_/g, " ")}</strong>
                        <p>
                          {otherNode && otherNode.id !== selectedNode.id
                            ? edge.sourceId === selectedNode.id
                              ? `Outgoing | ${selectedNode.label} -> ${otherNode.label}`
                              : `Incoming | ${otherNode.label} -> ${selectedNode.label}`
                            : selectedNode.label}
                        </p>
                        {edge.rationale ? <p>{edge.rationale}</p> : null}
                        <p>
                          {edge.weight !== null ? `Weight ${edge.weight}` : "Unweighted"}
                          {edge.confidence !== null ? ` | Confidence ${Math.round(edge.confidence * 100)}%` : ""}
                        </p>
                        <div className="hero-actions">
                          {edge.crossSystem ? <span className="chip">Cross-system</span> : null}
                          {me.data && edge.sourceId === selectedNode.id ? (
                            <button
                              type="button"
                              className="button button-secondary"
                              onClick={() => {
                                setEditingEdgeId(edge.id);
                                setEditingRelationshipType(edge.relationship as (typeof relationshipOptions)[number]);
                                setEditingRationale(edge.rationale ?? "");
                                setEditingWeight(edge.weight === null ? "" : String(edge.weight));
                                setEditingConfidence(edge.confidence === null ? "" : String(edge.confidence));
                                setEditingError(null);
                              }}
                            >
                              Edit
                            </button>
                          ) : null}
                          {me.data && edge.sourceId === selectedNode.id ? (
                            <button
                              type="button"
                              className="button button-secondary"
                              onClick={async () => {
                                await deleteLink.mutateAsync({
                                  sourceNodeId: selectedNode.id,
                                  linkId: edge.id,
                                });
                                await atlas.refetch();
                              }}
                              disabled={deleteLink.isPending}
                            >
                              {deleteLink.isPending ? "Removing..." : "Remove"}
                            </button>
                          ) : null}
                        </div>
                        {editingEdgeId === edge.id ? (
                          <form className="stack" onSubmit={onUpdateRelationship}>
                            <label className="field">
                              <span>Relationship type</span>
                              <select
                                aria-label={`Edit relationship type for ${otherNode?.label ?? edge.id}`}
                                value={editingRelationshipType}
                                onChange={(event) =>
                                  setEditingRelationshipType(
                                    event.target.value as (typeof relationshipOptions)[number],
                                  )
                                }
                              >
                                {relationshipOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option.replace(/_/g, " ")}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="field">
                              <span>Rationale</span>
                              <textarea
                                aria-label={`Edit rationale for ${otherNode?.label ?? edge.id}`}
                                rows={3}
                                value={editingRationale}
                                onChange={(event) => setEditingRationale(event.target.value)}
                              />
                            </label>
                            <label className="field">
                              <span>Weight</span>
                              <input
                                aria-label={`Edit weight for ${otherNode?.label ?? edge.id}`}
                                type="number"
                                min={1}
                                max={5}
                                value={editingWeight}
                                onChange={(event) => setEditingWeight(event.target.value)}
                              />
                            </label>
                            <label className="field">
                              <span>Confidence</span>
                              <input
                                aria-label={`Edit confidence for ${otherNode?.label ?? edge.id}`}
                                type="number"
                                min={0}
                                max={1}
                                step="0.01"
                                value={editingConfidence}
                                onChange={(event) => setEditingConfidence(event.target.value)}
                              />
                            </label>
                            {editingError ? <div className="field-error-banner">{editingError}</div> : null}
                            <div className="hero-actions">
                              <button
                                type="submit"
                                className="button button-primary"
                                disabled={updateLink.isPending}
                              >
                                {updateLink.isPending ? "Saving..." : "Save"}
                              </button>
                              <button
                                type="button"
                                className="button button-secondary"
                                onClick={() => {
                                  setEditingEdgeId(null);
                                  setEditingError(null);
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <p>No visible relationships for the current filter set.</p>
                )}
              </div>

              <div className="panel stack">
                <span className="eyebrow">Tension Signals</span>
                <h3>Where this node runs into resistance</h3>
                {tensionSignals?.criticalEdges.length ? (
                  <>
                    <p>
                      {tensionSignals.criticalEdges.length} direct contradiction or critique
                      {tensionSignals.criticalEdges.length === 1 ? "" : "s"}{" "}
                      {tensionSignals.criticalEdges.length === 1 ? "is" : "are"} visible for this node.
                    </p>
                    <div className="stack" aria-label="Atlas tension signals">
                      {tensionSignals.criticalEdges.map((signal) => (
                        <div key={signal.edgeId} className="relationship-card tension-card">
                          <strong>
                            {signal.directionLabel} | {signal.otherLabel}
                          </strong>
                          <p>{signal.relationship.replace(/_/g, " ")}</p>
                          <p>{signal.summary}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p>No direct contradiction or critique edges are visible for this node.</p>
                )}
                {tensionSignals?.contestedTargets.length ? (
                  <div className="stack">
                    <h3>Contested targets</h3>
                    {tensionSignals.contestedTargets.map((target) => (
                      <p key={target.nodeId}>
                        <strong>{target.label}</strong> is both supported and challenged from this node.
                      </p>
                    ))}
                  </div>
                ) : null}
                {tensionSignals?.routeTension ? (
                  <div className="stack">
                    <h3>Route tension</h3>
                    <p>{tensionSignals.routeTension}</p>
                  </div>
                ) : null}
                <div className="hero-actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setPathConstraint("critical");
                      syncAtlasParams({ pathRel: "critical" });
                    }}
                  >
                    Trace only tensions
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setEdgeTypeFilter("all");
                      syncAtlasParams({ edgeType: "all" });
                    }}
                  >
                    Clear edge filter
                  </button>
                </div>
              </div>

              <div className="panel stack">
                <span className="eyebrow">Contradiction Heatmap</span>
                <h3>Where tension is concentrated in this view</h3>
                <p>
                  {contradictionHeat.edgeIds.length} contradiction or critique edge
                  {contradictionHeat.edgeIds.length === 1 ? "" : "s"} are currently visible.
                </p>
                {contradictionHeat.hottestNodes.length ? (
                  <div className="stack" aria-label="Atlas contradiction heat ranking">
                    {contradictionHeat.hottestNodes.map((node) => (
                      <div key={node.nodeId} className="relationship-card tension-card">
                        <strong>{node.label}</strong>
                        <p>
                          Tension score {node.score} across {node.criticalEdges} contradiction or critique
                          edge{node.criticalEdges === 1 ? "" : "s"}.
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No contradiction heat is visible in the current graph.</p>
                )}
              </div>

              <div className="panel stack">
                <span className="eyebrow">System Contradiction Routes</span>
                <h3>Trace tension into another system</h3>
                {visibleOtherSystems.length ? (
                  <>
                    <label className="field">
                      <span>Target system</span>
                      <select
                        aria-label="Select system to trace contradiction routes into"
                        value={activeSystemTensionTargetSlug}
                        onChange={(event) => setSystemTensionTargetSlug(event.target.value)}
                      >
                        {visibleOtherSystems.map((system) => (
                          <option key={system.slug} value={system.slug}>
                            {system.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {contradictionRoutes?.shortest ? (
                      <>
                        <div className="card-grid two-up" aria-label="Atlas contradiction route comparison">
                          <article className="card">
                            <span className="eyebrow">Shortest critical route</span>
                            <p>
                              Reaches <strong>{contradictionRoutes.shortest.targetLabel}</strong> in{" "}
                              {contradictionRoutes.shortest.steps.length} hop
                              {contradictionRoutes.shortest.steps.length === 1 ? "" : "s"}.
                            </p>
                            <p>{contradictionRoutes.shortest.explanation.summary}</p>
                            <p>{contradictionRoutes.shortest.explanation.constraintSummary}</p>
                          </article>
                          <article className="card">
                            <span className="eyebrow">Strongest critical route</span>
                            <p>
                              Reaches <strong>{contradictionRoutes.strongest.targetLabel}</strong> with
                              route score {contradictionRoutes.strongest.score.toFixed(2)}.
                            </p>
                            <p>{contradictionRoutes.strongest.explanation.strengthSummary}</p>
                            <p>{contradictionRoutes.strongest.explanation.scopeSummary}</p>
                          </article>
                        </div>
                        <label className="field">
                          <span>Name investigation</span>
                          <input
                            aria-label="Name saved contradiction investigation"
                            value={contradictionPresetName}
                            onChange={(event) => setContradictionPresetName(event.target.value)}
                            placeholder="Alt-Theism vs Civic tension"
                          />
                        </label>
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={saveContradictionInvestigation}
                          disabled={!contradictionPresetName.trim()}
                        >
                          Save contradiction investigation
                        </button>
                      </>
                    ) : (
                      <p>No critical route reaches that system in the current visible graph.</p>
                    )}
                  </>
                ) : (
                  <p>No other visible systems are available from this node under the current filters.</p>
                )}
                {savedContradictionViews.length ? (
                  <div className="stack" aria-label="Saved contradiction investigations">
                    {savedContradictionViews.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        className="button button-secondary atlas-preset-button"
                        onClick={() => applySavedView(preset.params)}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="panel stack">
                <span className="eyebrow">Path Trace</span>
                <h3>Trace a route from {selectedNode.label}</h3>
                <label className="field">
                  <span>Route strategy</span>
                  <select
                    aria-label="Choose atlas route strategy"
                    value={routeMode}
                    onChange={(event) => {
                      const next = event.target.value as (typeof routeModeOptions)[number];
                      setRouteMode(next);
                      syncAtlasParams({ route: next });
                    }}
                  >
                    <option value="shortest">Shortest path</option>
                    <option value="strongest">Strongest path</option>
                  </select>
                </label>
                <label className="field">
                  <span>Hop semantics</span>
                  <select
                    aria-label="Choose atlas path relationship constraint"
                    value={pathConstraint}
                    onChange={(event) => {
                      const next = event.target.value as (typeof pathConstraintOptions)[number];
                      setPathConstraint(next);
                      syncAtlasParams({ pathRel: next, target: pathTargetNodeId || null });
                    }}
                  >
                    <option value="all">Any relationship</option>
                    <option value="affirming">Affirming hops</option>
                    <option value="critical">Critical hops</option>
                    <option value="analogical">Analogies only</option>
                    <option value="structural">Structural links</option>
                    <option value="contextual">Contextual associations</option>
                  </select>
                </label>
                <label className="field">
                  <span>Target node</span>
                  <select
                    aria-label="Select node to trace path to"
                    value={pathTargetNodeId}
                    onChange={(event) => {
                      const next = event.target.value;
                      setPathTargetNodeId(next);
                      syncAtlasParams({ target: next || null });
                    }}
                  >
                    <option value="">Choose a visible node</option>
                    {traceableTargets.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.label}
                      </option>
                    ))}
                  </select>
                </label>
                {pathTargetNodeId ? (
                  tracedPath ? (
                    <>
                      <p>
                        {tracedPath.edgeIds.length} hop{tracedPath.edgeIds.length === 1 ? "" : "s"} from{" "}
                        {selectedNode.label} to {tracedPath.targetLabel}.
                      </p>
                      <p>
                        Route score {tracedPath.score.toFixed(2)} using{" "}
                        {routeMode === "shortest" ? "hop count" : "edge strength"}.
                      </p>
                      <div className="card-grid two-up">
                        <article className="card">
                          <span className="eyebrow">Explanation</span>
                          <p>{tracedPath.explanation.summary}</p>
                          <p>{tracedPath.explanation.strengthSummary}</p>
                        </article>
                        <article className="card">
                          <span className="eyebrow">Route Profile</span>
                          <p>{tracedPath.explanation.scopeSummary}</p>
                          <p>{tracedPath.explanation.constraintSummary}</p>
                        </article>
                      </div>
                      <div className="stack" aria-label="Atlas traced path">
                        {tracedPath.steps.map((step, index) => (
                          <div key={`${step.edgeId}-${index}`} className="relationship-card">
                            <strong>
                              {step.fromLabel} {"->"} {step.toLabel}
                            </strong>
                            <p>{step.relationship.replace(/_/g, " ")}</p>
                            <p>
                              {step.weight !== null ? `Weight ${step.weight}` : "Unweighted"}
                              {step.confidence !== null
                                ? ` | Confidence ${Math.round(step.confidence * 100)}%`
                                : ""}
                            </p>
                            {step.crossSystem ? <span className="chip">Cross-system hop</span> : null}
                          </div>
                        ))}
                      </div>
                      <div className="panel stack">
                        <span className="eyebrow">Route Reading</span>
                        <div aria-label="Atlas path explanation" className="stack-xs">
                          {tracedPath.explanation.reading.map((line, index) => (
                            <p key={`${line}-${index}`}>{line}</p>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <p>No visible path reaches that node with the current filters.</p>
                  )
                ) : (
                  <p>Choose another visible node to highlight the shortest visible route.</p>
                )}
              </div>

              {me.data ? (
                <form className="panel stack" onSubmit={onCreateRelationship}>
                  <span className="eyebrow">Author From Atlas</span>
                  <h3>Create relationship from {selectedNode.label}</h3>
                  <label className="field">
                    <span>Search target nodes</span>
                    <input
                      aria-label="Search target nodes from atlas"
                      value={relationshipSearchTerm}
                      onChange={(event) => {
                        setRelationshipSearchTerm(event.target.value);
                        setTargetNodeId("");
                      }}
                      placeholder="Reciprocity, ritual memory..."
                    />
                  </label>
                  <label className="field">
                    <span>Target node</span>
                    <select
                      aria-label="Select target node from atlas"
                      value={targetNodeId}
                      onChange={(event) => setTargetNodeId(event.target.value)}
                    >
                      <option value="">Select a node</option>
                      {availableTargets.map((node) => (
                        <option key={node.id} value={node.id}>
                          {node.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Relationship type</span>
                    <select
                      aria-label="Select relationship type from atlas"
                      value={relationshipType}
                      onChange={(event) =>
                        setRelationshipType(event.target.value as (typeof relationshipOptions)[number])
                      }
                    >
                      {relationshipOptions.map((option) => (
                        <option key={option} value={option}>
                          {option.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Rationale</span>
                    <textarea
                      aria-label="Relationship rationale from atlas"
                      rows={3}
                      value={relationshipRationale}
                      onChange={(event) => setRelationshipRationale(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Weight</span>
                    <input
                      aria-label="Relationship weight from atlas"
                      type="number"
                      min={1}
                      max={5}
                      value={relationshipWeight}
                      onChange={(event) => setRelationshipWeight(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Confidence</span>
                    <input
                      aria-label="Relationship confidence from atlas"
                      type="number"
                      min={0}
                      max={1}
                      step="0.01"
                      value={relationshipConfidence}
                      onChange={(event) => setRelationshipConfidence(event.target.value)}
                    />
                  </label>
                  {relationshipError ? <div className="field-error-banner">{relationshipError}</div> : null}
                  <div className="hero-actions">
                    <button
                      type="submit"
                      className="button button-primary"
                      disabled={createLink.isPending}
                    >
                      {createLink.isPending ? "Linking..." : "Create relationship"}
                    </button>
                    <small>{authorableEdges.length} outgoing visible relationships from this node</small>
                  </div>
                </form>
              ) : null}

              <div className="panel stack">
                <span className="eyebrow">Share View</span>
                <h3>Save or share this atlas view</h3>
                <label className="field">
                  <span>Shareable URL</span>
                  <input aria-label="Shareable atlas URL" value={shareableUrl} readOnly />
                </label>
                <div className="atlas-preset-actions">
                  <label className="field">
                    <span>Preset name</span>
                    <input
                      aria-label="Name saved atlas view"
                      value={presetName}
                      onChange={(event) => setPresetName(event.target.value)}
                      placeholder="Cross-system bridges"
                    />
                  </label>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={saveCurrentView}
                    disabled={!presetName.trim()}
                  >
                    Save current view
                  </button>
                </div>
                {savedViews.length ? (
                  <div className="stack" aria-label="Saved atlas views">
                    {savedViews.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        className="button button-secondary atlas-preset-button"
                        onClick={() => applySavedView(preset.params)}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>No saved views yet.</p>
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

function findPathBetweenNodes(
  nodes: {
    id: string;
    label: string;
  }[],
  edges: {
    id: string;
    sourceId: string;
    targetId: string;
    relationship: string;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[],
  sourceId: string,
  targetId: string,
  routeMode: "shortest" | "strongest",
  pathConstraint: (typeof pathConstraintOptions)[number],
): AtlasPathResult | null {
  if (!targetId || sourceId === targetId) {
    return null;
  }

  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  if (!nodeMap.has(sourceId) || !nodeMap.has(targetId)) {
    return null;
  }

  const neighbors = new Map<
    string,
    {
      nodeId: string;
      edgeId: string;
      relationship: string;
      crossSystem: boolean;
      weight: number | null;
      confidence: number | null;
    }[]
  >();

  for (const edge of edges) {
    const sourceNeighbors = neighbors.get(edge.sourceId) ?? [];
    sourceNeighbors.push({
      nodeId: edge.targetId,
      edgeId: edge.id,
      relationship: edge.relationship,
      crossSystem: edge.crossSystem,
      weight: edge.weight,
      confidence: edge.confidence,
    });
    neighbors.set(edge.sourceId, sourceNeighbors);

    const targetNeighbors = neighbors.get(edge.targetId) ?? [];
    targetNeighbors.push({
      nodeId: edge.sourceId,
      edgeId: edge.id,
      relationship: edge.relationship,
      crossSystem: edge.crossSystem,
      weight: edge.weight,
      confidence: edge.confidence,
    });
    neighbors.set(edge.targetId, targetNeighbors);
  }

  const previous = new Map<
    string,
    {
      fromId: string;
      edgeId: string;
      relationship: string;
      crossSystem: boolean;
      weight: number | null;
      confidence: number | null;
    }
  >();
  const distances = new Map<string, number>([[sourceId, 0]]);
  const queue = new Set(nodes.map((node) => node.id));

  while (queue.size) {
    let current: string | null = null;
    let currentDistance = Number.POSITIVE_INFINITY;

    for (const nodeId of queue) {
      const distance = distances.get(nodeId) ?? Number.POSITIVE_INFINITY;
      if (distance < currentDistance) {
        current = nodeId;
        currentDistance = distance;
      }
    }

    if (!current || currentDistance === Number.POSITIVE_INFINITY) {
      break;
    }

    queue.delete(current);
    if (current === targetId) {
      break;
    }

    for (const neighbor of neighbors.get(current) ?? []) {
      if (!queue.has(neighbor.nodeId)) {
        continue;
      }

      if (!relationshipMatchesConstraint(neighbor.relationship, pathConstraint)) {
        continue;
      }

      const edgeCost =
        routeMode === "shortest"
          ? 1
          : calculateWeightedEdgeCost(neighbor.weight, neighbor.confidence, neighbor.crossSystem);
      const nextDistance = currentDistance + edgeCost;
      const knownDistance = distances.get(neighbor.nodeId) ?? Number.POSITIVE_INFINITY;

      if (nextDistance < knownDistance) {
        distances.set(neighbor.nodeId, nextDistance);
        previous.set(neighbor.nodeId, {
          fromId: current,
          edgeId: neighbor.edgeId,
          relationship: neighbor.relationship,
          crossSystem: neighbor.crossSystem,
          weight: neighbor.weight,
          confidence: neighbor.confidence,
        });
      }
    }
  }

  if (!previous.has(targetId)) {
    return null;
  }

  const steps: {
    edgeId: string;
    fromId: string;
    fromLabel: string;
    toId: string;
    toLabel: string;
    relationship: string;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[] = [];
  let cursor = targetId;

  while (cursor !== sourceId) {
    const prior = previous.get(cursor);
    if (!prior) {
      return null;
    }

    steps.unshift({
      edgeId: prior.edgeId,
      fromId: prior.fromId,
      fromLabel: nodeMap.get(prior.fromId)?.label ?? prior.fromId,
      toId: cursor,
      toLabel: nodeMap.get(cursor)?.label ?? cursor,
      relationship: prior.relationship,
      crossSystem: prior.crossSystem,
      weight: prior.weight,
      confidence: prior.confidence,
    });
    cursor = prior.fromId;
  }

  return {
    nodeIds: [sourceId, ...steps.map((step) => step.toId)],
    edgeIds: steps.map((step) => step.edgeId),
    steps,
    score:
      routeMode === "shortest"
        ? steps.length
        : Number(
            steps.reduce(
              (total, step) =>
                total +
                calculateRouteStrengthScore(step.weight, step.confidence, step.crossSystem),
              0,
            ).toFixed(2),
          ),
    explanation: buildPathExplanation(steps, nodeMap, sourceId, targetId, pathConstraint),
    targetLabel: nodeMap.get(targetId)?.label ?? targetId,
  };
}

function findBestSystemContradictionRoutes(
  nodes: {
    id: string;
    label: string;
    systemSlug: string;
  }[],
  edges: {
    id: string;
    sourceId: string;
    targetId: string;
    relationship: string;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[],
  sourceId: string,
  targetSystemSlug: string,
) {
  const targetNodes = nodes.filter((node) => node.systemSlug === targetSystemSlug && node.id !== sourceId);
  const shortestCandidates = targetNodes
    .map((node) => findPathBetweenNodes(nodes, edges, sourceId, node.id, "shortest", "critical"))
    .filter((path): path is AtlasPathResult => path !== null)
    .sort((left, right) => left.steps.length - right.steps.length || left.targetLabel.localeCompare(right.targetLabel));
  const strongestCandidates = targetNodes
    .map((node) => findPathBetweenNodes(nodes, edges, sourceId, node.id, "strongest", "critical"))
    .filter((path): path is AtlasPathResult => path !== null)
    .sort((left, right) => right.score - left.score || left.targetLabel.localeCompare(right.targetLabel));

  return {
    shortest: shortestCandidates[0] ?? null,
    strongest: strongestCandidates[0] ?? null,
  };
}

function relationshipMatchesConstraint(
  relationship: string,
  pathConstraint: (typeof pathConstraintOptions)[number],
) {
  switch (pathConstraint) {
    case "affirming":
      return ["supports", "derives_from", "expands_on", "depends_on", "part_of", "branch_of", "influenced_by"].includes(
        relationship,
      );
    case "critical":
      return ["contradicts", "critiques"].includes(relationship);
    case "analogical":
      return relationship === "analogous_to";
    case "structural":
      return ["depends_on", "part_of", "branch_of", "derives_from"].includes(relationship);
    case "contextual":
      return ["geographically_associated_with", "historically_associated_with", "influenced_by"].includes(
        relationship,
      );
    default:
      return true;
  }
}

function calculateWeightedEdgeCost(
  weight: number | null,
  confidence: number | null,
  crossSystem: boolean,
) {
  const strength = calculateRouteStrengthScore(weight, confidence, crossSystem);
  return Math.max(0.2, 2.6 - strength);
}

function calculateRouteStrengthScore(
  weight: number | null,
  confidence: number | null,
  crossSystem: boolean,
) {
  return (weight ?? 1) * 0.45 + (confidence ?? 0) * 1.4 + (crossSystem ? 0.25 : 0);
}

function buildPathExplanation(
  steps: {
    fromId: string;
    fromLabel: string;
    toId: string;
    toLabel: string;
    relationship: string;
    crossSystem: boolean;
    weight: number | null;
    confidence: number | null;
  }[],
  nodeMap: Map<string, { id: string; label: string }>,
  sourceId: string,
  targetId: string,
  pathConstraint: (typeof pathConstraintOptions)[number],
) {
  const crossSystemHops = steps.filter((step) => step.crossSystem).length;
  const strongestHop = steps.reduce<(typeof steps)[number] | null>((best, step) => {
    if (!best) {
      return step;
    }
    return calculateRouteStrengthScore(step.weight, step.confidence, step.crossSystem) >
      calculateRouteStrengthScore(best.weight, best.confidence, best.crossSystem)
      ? step
      : best;
  }, null);
  const weakestHop = steps.reduce<(typeof steps)[number] | null>((weakest, step) => {
    if (!weakest) {
      return step;
    }
    return calculateRouteStrengthScore(step.weight, step.confidence, step.crossSystem) <
      calculateRouteStrengthScore(weakest.weight, weakest.confidence, weakest.crossSystem)
      ? step
      : weakest;
  }, null);
  const summary =
    steps.length === 1
      ? `${nodeMap.get(sourceId)?.label ?? sourceId} reaches ${nodeMap.get(targetId)?.label ?? targetId} directly.`
      : `${nodeMap.get(sourceId)?.label ?? sourceId} reaches ${nodeMap.get(targetId)?.label ?? targetId} through ${steps.length - 1} intermediate belief hop${steps.length === 2 ? "" : "s"}.`;
  const strengthSummary = strongestHop
    ? `Strongest hop: ${strongestHop.fromLabel} -> ${strongestHop.toLabel} via ${strongestHop.relationship.replace(/_/g, " ")}.`
    : "No route strength signal available.";
  const scopeSummary =
    crossSystemHops > 0
      ? `This route crosses systems ${crossSystemHops} time${crossSystemHops === 1 ? "" : "s"}, so it explains a bridge rather than a purely internal chain.`
      : "This route stays inside one system, so it traces an internal canon chain.";
  const constraintSummary =
    pathConstraint === "all"
      ? "No semantic constraint was applied to route hops."
      : `Route hops were limited to ${pathConstraint.replace(/_/g, " ")} relationships.`;
  const reading = steps.map((step, index) => {
    const strength = calculateRouteStrengthScore(step.weight, step.confidence, step.crossSystem).toFixed(2);
    const weaknessNote =
      weakestHop?.fromId === step.fromId &&
      weakestHop?.toId === step.toId &&
      weakestHop?.relationship === step.relationship
        ? " This is the weakest explanatory hop in the route."
        : "";
    return `Hop ${index + 1}: ${step.fromLabel} ${step.relationship.replace(/_/g, " ")} ${step.toLabel} (score ${strength}).${weaknessNote}`;
  });

  return {
    summary,
    strengthSummary,
    scopeSummary,
    constraintSummary,
    reading,
  };
}

function analyzeTensionSignals(
  selectedNodeId: string,
  nodes: { id: string; label: string }[],
  selectedEdges: {
    id: string;
    sourceId: string;
    targetId: string;
    relationship: string;
    rationale: string | null;
    crossSystem: boolean;
  }[],
  tracedPath: {
    steps: {
      fromLabel: string;
      toLabel: string;
      relationship: string;
    }[];
  } | null,
) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const criticalEdges = selectedEdges
    .filter((edge) => ["contradicts", "critiques"].includes(edge.relationship))
    .map((edge) => {
      const otherId = edge.sourceId === selectedNodeId ? edge.targetId : edge.sourceId;
      const otherLabel = nodeMap.get(otherId)?.label ?? otherId;
      const outgoing = edge.sourceId === selectedNodeId;

      return {
        edgeId: edge.id,
        otherLabel,
        relationship: edge.relationship,
        directionLabel: outgoing ? "Outgoing tension" : "Incoming tension",
        summary:
          edge.rationale ??
          (outgoing
            ? `This node directly challenges ${otherLabel}.`
            : `${otherLabel} directly challenges this node.`),
      };
    });

  const edgesByTarget = new Map<string, Set<string>>();
  for (const edge of selectedEdges) {
    const otherId = edge.sourceId === selectedNodeId ? edge.targetId : edge.sourceId;
    const current = edgesByTarget.get(otherId) ?? new Set<string>();
    current.add(edge.relationship);
    edgesByTarget.set(otherId, current);
  }

  const contestedTargets = Array.from(edgesByTarget.entries())
    .filter(([, relationships]) => {
      const hasAffirming = Array.from(relationships).some((relationship) =>
        ["supports", "derives_from", "expands_on", "depends_on", "part_of", "branch_of"].includes(
          relationship,
        ),
      );
      const hasCritical = Array.from(relationships).some((relationship) =>
        ["contradicts", "critiques"].includes(relationship),
      );

      return hasAffirming && hasCritical;
    })
    .map(([nodeId]) => ({
      nodeId,
      label: nodeMap.get(nodeId)?.label ?? nodeId,
    }));

  const criticalStepCount =
    tracedPath?.steps.filter((step) => ["contradicts", "critiques"].includes(step.relationship))
      .length ?? 0;
  const routeTension =
    criticalStepCount > 0
      ? `The active route contains ${criticalStepCount} contradiction or critique hop${criticalStepCount === 1 ? "" : "s"}, so the bridge depends on explicit tension rather than pure agreement.`
      : null;

  return {
    criticalEdges,
    contestedTargets,
    routeTension,
  };
}

function buildSystemTensionSummary(
  systems: {
    id: string;
    slug: string;
    name: string;
  }[],
  nodes: {
    id: string;
    label: string;
    systemId: string;
  }[],
  edges: {
    sourceId: string;
    targetId: string;
    relationship: string;
    crossSystem: boolean;
  }[],
) {
  const criticalRelationships = new Set(["contradicts", "critiques"]);
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const systemMap = new Map(systems.map((system) => [system.id, system]));
  const summaries = new Map<
    string,
    {
      systemId: string;
      systemSlug: string;
      systemName: string;
      totalCriticalEdges: number;
      internalCriticalEdges: number;
      crossSystemCriticalEdges: number;
      nodePressure: Map<string, { label: string; count: number }>;
    }
  >();

  for (const edge of edges) {
    if (!criticalRelationships.has(edge.relationship)) {
      continue;
    }

    const sourceNode = nodeMap.get(edge.sourceId);
    const targetNode = nodeMap.get(edge.targetId);
    if (!sourceNode || !targetNode) {
      continue;
    }

    const touchedSystems = Array.from(new Set([sourceNode.systemId, targetNode.systemId]));
    for (const systemId of touchedSystems) {
      const system = systemMap.get(systemId);
      if (!system) {
        continue;
      }

      const existing =
        summaries.get(systemId) ??
        {
          systemId: system.id,
          systemSlug: system.slug,
          systemName: system.name,
          totalCriticalEdges: 0,
          internalCriticalEdges: 0,
          crossSystemCriticalEdges: 0,
          nodePressure: new Map<string, { label: string; count: number }>(),
        };

      existing.totalCriticalEdges += 1;
      if (edge.crossSystem) {
        existing.crossSystemCriticalEdges += 1;
      } else {
        existing.internalCriticalEdges += 1;
      }

      for (const node of [sourceNode, targetNode]) {
        if (node.systemId !== systemId) {
          continue;
        }

        const current = existing.nodePressure.get(node.id) ?? { label: node.label, count: 0 };
        current.count += 1;
        existing.nodePressure.set(node.id, current);
      }

      summaries.set(systemId, existing);
    }
  }

  return Array.from(summaries.values())
    .map((summary) => {
      const topPressuredNode =
        Array.from(summary.nodePressure.entries())
          .sort((left, right) => right[1].count - left[1].count || left[1].label.localeCompare(right[1].label))[0]?.[1] ??
        { label: "No node", count: 0 };

      return {
        systemId: summary.systemId,
        systemSlug: summary.systemSlug,
        systemName: summary.systemName,
        totalCriticalEdges: summary.totalCriticalEdges,
        internalCriticalEdges: summary.internalCriticalEdges,
        crossSystemCriticalEdges: summary.crossSystemCriticalEdges,
        topPressuredNodeLabel: topPressuredNode.label,
        topPressuredNodeCount: topPressuredNode.count,
      };
    })
    .sort((left, right) => right.totalCriticalEdges - left.totalCriticalEdges || left.systemName.localeCompare(right.systemName));
}

function buildContradictionHeatMap(
  nodes: {
    id: string;
    label: string;
  }[],
  edges: {
    id: string;
    sourceId: string;
    targetId: string;
    relationship: string;
    crossSystem: boolean;
  }[],
) {
  const criticalRelationships = new Set(["contradicts", "critiques"]);
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const nodeStrength: Record<string, number> = {};
  const edgeIds: string[] = [];

  for (const edge of edges) {
    if (!criticalRelationships.has(edge.relationship)) {
      continue;
    }

    edgeIds.push(edge.id);
    const edgeStrength = edge.crossSystem ? 2 : 1;
    nodeStrength[edge.sourceId] = (nodeStrength[edge.sourceId] ?? 0) + edgeStrength;
    nodeStrength[edge.targetId] = (nodeStrength[edge.targetId] ?? 0) + edgeStrength;
  }

  const hottestNodes = Object.entries(nodeStrength)
    .map(([nodeId, score]) => ({
      nodeId,
      label: nodeMap.get(nodeId)?.label ?? nodeId,
      score,
      criticalEdges: Math.max(1, Math.round(score / 2)),
    }))
    .sort((left, right) => right.score - left.score || left.label.localeCompare(right.label))
    .slice(0, 4);

  return {
    edgeIds,
    nodeStrength,
    hottestNodes,
  };
}
