import { useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { TruthStateBadge } from "../components/TruthStateBadge";
import { useNode } from "../hooks/useBeliefAtlas";

export function NodeDetailPage() {
  const { nodeId = "" } = useParams();
  const node = useNode(nodeId);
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

  return (
    <div className="content-grid">
      <article className="panel stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{data.nodeType}</span>
            <h1>{data.title}</h1>
          </div>
          <TruthStateBadge truthState={data.truthState} />
        </div>
        <p>{data.body}</p>
      </article>
      <aside className="panel stack">
        <span className="eyebrow">Relationships</span>
        {data.links.map((link) => (
          <div key={link.id} className="relationship-item">
            <strong>{link.title}</strong>
            <span>{link.relationship}</span>
          </div>
        ))}
      </aside>
    </div>
  );
}
