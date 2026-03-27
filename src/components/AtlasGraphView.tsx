import { useMemo } from "react";
import type { AtlasSummary } from "../lib/api";

export function AtlasGraphView({
  graph,
  selectedNodeId,
  onSelectNode,
}: {
  graph: AtlasSummary["graph"];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const nodeMap = useMemo(() => new Map(graph.nodes.map((node) => [node.id, node])), [graph.nodes]);

  return (
    <svg viewBox="0 0 100 100" className="atlas-graph" role="img" aria-label="Belief Atlas graph">
      <rect x="0" y="0" width="100" height="100" rx="4" className="atlas-graph-bg" />
      <defs>
        <marker
          id="atlas-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="4"
          markerHeight="4"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="atlas-edge-arrow" />
        </marker>
      </defs>
      {graph.systems.map((system) => {
        const systemNodes = graph.nodes.filter((node) => node.systemId === system.id);
        if (!systemNodes.length) {
          return null;
        }

        const x = Math.min(...systemNodes.map((node) => node.x)) - 7;
        const width = Math.max(...systemNodes.map((node) => node.x)) - x + 7;

        return (
          <g key={system.id}>
            <rect x={x} y="6" width={width} height="88" rx="6" fill={system.color} opacity="0.08" />
            <text x={x + 2} y="12" className="atlas-graph-label">
              {system.name}
            </text>
          </g>
        );
      })}

      {graph.edges.map((edge) => {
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
            markerEnd="url(#atlas-arrow)"
            strokeWidth={1 + ((edge.weight ?? 1) - 1) * 0.35 + ((edge.confidence ?? 0) * 0.8)}
            className={`atlas-edge ${edge.crossSystem ? "cross-system" : ""} ${active ? "active" : ""}`}
          />
        );
      })}

      {graph.nodes.map((node) => (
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
          <circle cx={node.x} cy={node.y} r={4 + Math.min(node.degree, 4)} className={`atlas-node-dot ${node.truthState}`} />
          <text x={node.x} y={node.y - 7} textAnchor="middle" className="atlas-node-text">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
