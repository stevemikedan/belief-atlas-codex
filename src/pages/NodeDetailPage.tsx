import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { useCreateLink, useMe, useNode, useSearch } from "../hooks/useBeliefAtlas";

export function NodeDetailPage() {
  const { nodeId = "" } = useParams();
  const node = useNode(nodeId);
  const me = useMe();
  const createLink = useCreateLink();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [relationship, setRelationship] = useState("supports");
  const [rationale, setRationale] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const search = useSearch(searchTerm);
  const data = node.data;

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

  const availableTargets =
    search.data?.nodes.filter((candidate) => candidate.id !== nodeData.id) ?? [];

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
        relationship: relationship as
          | "supports"
          | "contradicts"
          | "derives_from"
          | "analogous_to"
          | "expands_on"
          | "depends_on"
          | "part_of"
          | "branch_of"
          | "critiques"
          | "influenced_by"
          | "geographically_associated_with"
          | "historically_associated_with",
        rationale,
      });
      setSearchTerm("");
      setSelectedTargetId("");
      setRationale("");
      await node.refetch();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create relationship.");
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
        </div>
        <p>{nodeData.body}</p>
      </article>

      <aside className="stack-lg">
        <section className="panel stack">
          <span className="eyebrow">Revision History</span>
          {nodeData.revisions.map((revision) => (
            <div key={revision.id} className="revision-item">
              <strong>{revision.changeSummary}</strong>
              <span className="muted">
                {revision.editorDisplayName} | {revision.createdAt}
              </span>
            </div>
          ))}
        </section>

        <section className="panel stack">
          <span className="eyebrow">Relationships</span>
          {nodeData.links.map((link) => (
            <div key={link.id} className="relationship-item">
              <strong>{link.title}</strong>
              <span>{link.relationship}</span>
            </div>
          ))}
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
                onChange={(event) => setRelationship(event.target.value)}
              >
                <option value="supports">Supports</option>
                <option value="contradicts">Contradicts</option>
                <option value="derives_from">Derives From</option>
                <option value="analogous_to">Analogous To</option>
                <option value="expands_on">Expands On</option>
                <option value="depends_on">Depends On</option>
                <option value="part_of">Part Of</option>
                <option value="branch_of">Branch Of</option>
                <option value="critiques">Critiques</option>
                <option value="influenced_by">Influenced By</option>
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
