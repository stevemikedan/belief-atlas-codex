import { FormEvent, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { useCreateLink, useDeleteLink, useMe, useNode, useSearch, useUpdateLink } from "../hooks/useBeliefAtlas";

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

export function NodeDetailPage() {
  const { nodeId = "" } = useParams();
  const node = useNode(nodeId);
  const me = useMe();
  const createLink = useCreateLink();
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [relationship, setRelationship] =
    useState<(typeof relationshipOptions)[number]>("supports");
  const [rationale, setRationale] = useState("");
  const [weight, setWeight] = useState("");
  const [confidence, setConfidence] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editingRelationship, setEditingRelationship] =
    useState<(typeof relationshipOptions)[number]>("supports");
  const [editingRationale, setEditingRationale] = useState("");
  const [editingWeight, setEditingWeight] = useState("");
  const [editingConfidence, setEditingConfidence] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [relationshipFilter, setRelationshipFilter] = useState("all");
  const [scopeFilter, setScopeFilter] = useState<"all" | "local" | "cross_system">("all");
  const search = useSearch(searchTerm);
  const data = node.data;

  const relationships = useMemo(() => {
    if (!data) {
      return [];
    }

    return data.links.filter((link) => {
      if (relationshipFilter !== "all" && link.relationship !== relationshipFilter) {
        return false;
      }

      if (scopeFilter === "cross_system" && !link.crossSystem) {
        return false;
      }

      if (scopeFilter === "local" && link.crossSystem) {
        return false;
      }

      return true;
    });
  }, [data, relationshipFilter, scopeFilter]);

  if (node.isLoading) {
    return (
      <LoadingState
        title="Loading node"
        description="Fetching the node body and its local relationships."
      />
    );
  }

  if (node.isError || !data) {
    return (
      <ErrorState
        title="Node could not load"
        description="That node is missing or unavailable right now."
      />
    );
  }

  const nodeData = data;
  const availableTargets = search.data?.nodes.filter((candidate) => candidate.id !== data.id) ?? [];
  const uniqueRelationshipTypes = Array.from(
    new Set(nodeData.links.map((link) => link.relationship)),
  ).sort();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    if (!selectedTargetId) {
      setSubmitError("Choose a target node before creating a relationship.");
      return;
    }

    try {
      await createLink.mutateAsync({
        sourceNodeId: nodeData.id,
        targetNodeId: selectedTargetId,
        relationship,
        rationale,
        weight: weight ? Number(weight) : null,
        confidence: confidence ? Number(confidence) : null,
      });
      setSearchTerm("");
      setSelectedTargetId("");
      setRationale("");
      setWeight("");
      setConfidence("");
      await node.refetch();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create relationship.");
    }
  }

  async function onUpdateLink(event: FormEvent) {
    event.preventDefault();
    if (!editingLinkId) {
      return;
    }

    setEditError(null);

    try {
      await updateLink.mutateAsync({
        linkId: editingLinkId,
        sourceNodeId: nodeData.id,
        relationship: editingRelationship,
        rationale: editingRationale,
        weight: editingWeight ? Number(editingWeight) : null,
        confidence: editingConfidence ? Number(editingConfidence) : null,
      });
      setEditingLinkId(null);
      setEditingRationale("");
      await node.refetch();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Unable to update relationship.");
    }
  }

  return (
    <div className="content-grid">
      <article className="panel stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{nodeData.nodeType}</span>
            <h1>{nodeData.title}</h1>
          </div>
          <TruthStateBadge truthState={nodeData.truthState} />
        </div>
        <p className="muted">
          {nodeData.system.name} | {nodeData.status}
        </p>
        {nodeData.summary ? <p className="muted">{nodeData.summary}</p> : null}
        <div className="hero-actions">
          <Link to={`/nodes/${nodeData.id}/edit`} className="button button-secondary">
            Edit node
          </Link>
          <Link to={`/atlas?system=${nodeData.system.slug}&node=${nodeData.id}`} className="button button-secondary">
            Open in atlas
          </Link>
        </div>
        <p>{nodeData.body}</p>
      </article>

      <aside className="stack-lg">
        <section className="panel stack">
          <span className="eyebrow">Revision History</span>
          {data.revisions.map((revision) => (
            <div key={revision.id} className="revision-item">
              <strong>{revision.changeSummary}</strong>
              <span className="muted">
                {revision.editorDisplayName} | {revision.createdAt}
              </span>
            </div>
          ))}
        </section>

        <section className="panel stack">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Relationships</span>
              <h2>Graph connections</h2>
            </div>
          <span className="chip">{nodeData.links.length} total</span>
          </div>

          <div className="relationship-filters">
            <label className="field">
              <span>Relationship type</span>
              <select
                aria-label="Filter relationships by type"
                value={relationshipFilter}
                onChange={(event) => setRelationshipFilter(event.target.value)}
              >
                <option value="all">All relationship types</option>
                {uniqueRelationshipTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Scope</span>
              <select
                aria-label="Filter relationships by scope"
                value={scopeFilter}
                onChange={(event) =>
                  setScopeFilter(event.target.value as "all" | "local" | "cross_system")
                }
              >
                <option value="all">All relationships</option>
                <option value="local">Same system only</option>
                <option value="cross_system">Cross-system only</option>
              </select>
            </label>
          </div>

          {relationships.length ? (
            relationships.map((link) => (
              <div key={link.id} className="relationship-card">
                <div className="card-header">
                  <strong>{link.title}</strong>
                  <TruthStateBadge truthState={link.truthState} />
                </div>
                <p className="muted">
                  {link.relationship.replace(/_/g, " ")} | {link.type} | {link.systemName}
                </p>
                {link.rationale ? <p className="muted">{link.rationale}</p> : null}
                {link.weight !== null || link.confidence !== null ? (
                  <p className="muted">
                    {link.weight !== null ? `Weight ${link.weight}` : "Unweighted"}
                    {link.confidence !== null ? ` | Confidence ${Math.round(link.confidence * 100)}%` : ""}
                  </p>
                ) : null}
                <div className="hero-actions">
                  <Link className="button button-secondary" to={`/nodes/${link.nodeId}`}>
                    Open node
                  </Link>
                  <Link
                    className="button button-secondary"
                    to={`/atlas?system=${link.systemSlug}&node=${link.nodeId}`}
                  >
                    Atlas focus
                  </Link>
                  {link.crossSystem ? (
                    <Link
                      className="button button-secondary"
                      to={`/compare?left=${nodeData.system.slug}&right=${link.systemSlug}`}
                    >
                      Compare systems
                    </Link>
                  ) : null}
                  {me.data ? (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        setEditingLinkId(link.id);
                        setEditingRelationship(link.relationship as (typeof relationshipOptions)[number]);
                        setEditingRationale(link.rationale ?? "");
                        setEditingWeight(link.weight === null ? "" : String(link.weight));
                        setEditingConfidence(link.confidence === null ? "" : String(link.confidence));
                        setEditError(null);
                      }}
                    >
                      Edit relationship
                    </button>
                  ) : null}
                  {me.data ? (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={async () => {
                        await deleteLink.mutateAsync({ sourceNodeId: nodeData.id, linkId: link.id });
                        await node.refetch();
                      }}
                      disabled={deleteLink.isPending}
                    >
                      {deleteLink.isPending ? "Removing..." : "Remove relationship"}
                    </button>
                  ) : null}
                </div>
                {editingLinkId === link.id ? (
                  <form className="stack" onSubmit={onUpdateLink}>
                    <label className="field">
                      <span>Relationship type</span>
                      <select
                        aria-label={`Relationship type for ${link.title}`}
                        value={editingRelationship}
                        onChange={(event) =>
                          setEditingRelationship(event.target.value as (typeof relationshipOptions)[number])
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
                      <span>Editorial rationale</span>
                      <textarea
                        aria-label={`Editorial rationale for ${link.title}`}
                        rows={3}
                        value={editingRationale}
                        onChange={(event) => setEditingRationale(event.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Weight</span>
                      <input
                        aria-label={`Weight for ${link.title}`}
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
                        aria-label={`Confidence for ${link.title}`}
                        type="number"
                        min={0}
                        max={1}
                        step="0.01"
                        value={editingConfidence}
                        onChange={(event) => setEditingConfidence(event.target.value)}
                      />
                    </label>
                    {editError ? <div className="field-error-banner">{editError}</div> : null}
                    <div className="hero-actions">
                      <button
                        type="submit"
                        className="button button-primary"
                        disabled={updateLink.isPending}
                      >
                        {updateLink.isPending ? "Saving..." : "Save relationship"}
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => {
                          setEditingLinkId(null);
                          setEditError(null);
                          setEditingWeight("");
                          setEditingConfidence("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : null}
              </div>
            ))
          ) : (
            <p>No relationships match the current filters.</p>
          )}
        </section>

        {me.data ? (
          <form className="panel stack" onSubmit={onSubmit}>
            <span className="eyebrow">Add Relationship</span>
            <label className="field">
              <span>Search Nodes</span>
              <input
                aria-label="Search Nodes"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setSelectedTargetId("");
                }}
              />
            </label>
            <label className="field">
              <span>Target Node</span>
              <select
                aria-label="Target Node"
                value={selectedTargetId}
                onChange={(event) => setSelectedTargetId(event.target.value)}
              >
                <option value="">Select a node</option>
                {availableTargets.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Relationship</span>
              <select
                aria-label="Relationship"
                value={relationship}
                onChange={(event) =>
                  setRelationship(event.target.value as (typeof relationshipOptions)[number])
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
                aria-label="Rationale"
                rows={3}
                value={rationale}
                onChange={(event) => setRationale(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Weight</span>
              <input
                aria-label="Weight"
                type="number"
                min={1}
                max={5}
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Confidence</span>
              <input
                aria-label="Confidence"
                type="number"
                min={0}
                max={1}
                step="0.01"
                value={confidence}
                onChange={(event) => setConfidence(event.target.value)}
              />
            </label>
            {submitError ? <div className="field-error-banner">{submitError}</div> : null}
            <div className="hero-actions">
              <button type="submit" className="button button-primary" disabled={createLink.isPending}>
                {createLink.isPending ? "Linking..." : "Add relationship"}
              </button>
            </div>
          </form>
        ) : null}
      </aside>
    </div>
  );
}
