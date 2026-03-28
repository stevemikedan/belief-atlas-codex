import { useMemo } from "react";
import type { AtlasSummary } from "../lib/api";

export function AtlasGraphView({
  graph,
  selectedNodeId,
  onSelectNode,
  layoutMode,
  highlightedNodeIds = [],
  highlightedEdgeIds = [],
  tensionNodeStrength = {},
  tensionEdgeIds = [],
}: {
  graph: AtlasSummary["graph"];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  layoutMode: "system" | "cluster";
  highlightedNodeIds?: string[];
  highlightedEdgeIds?: string[];
  tensionNodeStrength?: Record<string, number>;
  tensionEdgeIds?: string[];
}) {
  const layoutNodes = useMemo(() => {
    const nodesWithCluster = graph.nodes.map((node) => ({
      ...node,
      crossSystemDegree: node.crossSystemDegree ?? 0,
      clusterKey: node.clusterKey ?? clusterKeyForNodeType(node.nodeType),
      clusterLabel: node.clusterLabel ?? clusterLabelForNodeType(node.nodeType),
    }));

    if (layoutMode === "system") {
      return nodesWithCluster;
    }

    const orderedClusters =
      graph.analytics?.clusters.map((cluster) => cluster.clusterKey) ??
      Array.from(new Set(nodesWithCluster.map((node) => node.clusterKey)));
    const clusterGroups = new Map<string, typeof nodesWithCluster>();

    for (const node of nodesWithCluster) {
      const current = clusterGroups.get(node.clusterKey) ?? [];
      current.push(node);
      clusterGroups.set(node.clusterKey, current);
    }

    return nodesWithCluster.map((node) => {
      const cluster = clusterGroups.get(node.clusterKey) ?? [node];
      const clusterIndex = Math.max(orderedClusters.indexOf(node.clusterKey), 0);
      const nodeIndex = Math.max(cluster.findIndex((item) => item.id === node.id), 0);
      const xStep = orderedClusters.length > 1 ? 70 / (orderedClusters.length - 1) : 0;
      const yStep = 72 / Math.max(cluster.length, 1);

      return {
        ...node,
        x: Math.round(15 + clusterIndex * xStep),
        y: Math.round(14 + yStep / 2 + nodeIndex * yStep),
      };
    });
  }, [graph.analytics, graph.nodes, layoutMode]);

  const nodeMap = useMemo(
    () => new Map(layoutNodes.map((node) => [node.id, node])),
    [layoutNodes],
  );

  const groups = useMemo(() => {
    const key = layoutMode === "system" ? "systemId" : "clusterKey";
    const labelKey = layoutMode === "system" ? "systemName" : "clusterLabel";
    const fillKey = layoutMode === "system" ? "systemId" : "clusterKey";

    const entries = new Map<
      string,
      { label: string; nodes: typeof layoutNodes; color: string }
    >();

    for (const node of layoutNodes) {
      const groupKey = node[key];
      const current = entries.get(groupKey) ?? {
        label: String(node[labelKey]),
        nodes: [],
        color:
          layoutMode === "system"
            ? graph.systems.find((system) => system.id === node.systemId)?.color ?? "#d4c4a8"
            : colorForCluster(node.clusterKey),
      };
      current.nodes.push(node);
      entries.set(groupKey, current);
    }

    return Array.from(entries.entries());
  }, [graph.systems, layoutMode, layoutNodes]);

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
      {groups.map(([groupKey, group]) => {
        if (!group.nodes.length) {
          return null;
        }

        const x = Math.min(...group.nodes.map((node) => node.x)) - 7;
        const y = Math.min(...group.nodes.map((node) => node.y)) - 8;
        const width = Math.max(...group.nodes.map((node) => node.x)) - x + 7;
        const height = Math.max(...group.nodes.map((node) => node.y)) - y + 9;

        return (
          <g key={groupKey}>
            <rect
              x={x}
              y={layoutMode === "system" ? 6 : y}
              width={width}
              height={layoutMode === "system" ? 88 : Math.max(height, 18)}
              rx="6"
              fill={group.color}
              opacity={layoutMode === "system" ? "0.08" : "0.12"}
            />
            <text x={x + 2} y={layoutMode === "system" ? 12 : y + 4} className="atlas-graph-label">
              {group.label}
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
        const highlighted = highlightedEdgeIds.includes(edge.id);
        const tension = tensionEdgeIds.includes(edge.id);

        return (
          <line
            key={edge.id}
            x1={source.x}
            y1={source.y}
            x2={target.x}
            y2={target.y}
            markerEnd="url(#atlas-arrow)"
            strokeWidth={1 + ((edge.weight ?? 1) - 1) * 0.35 + ((edge.confidence ?? 0) * 0.8)}
            className={`atlas-edge ${edge.crossSystem ? "cross-system" : ""} ${active ? "active" : ""} ${highlighted ? "highlighted" : ""} ${tension ? "tension" : ""}`}
          />
        );
      })}

      {layoutNodes.map((node) => (
        <g
          key={node.id}
          className={`atlas-node ${selectedNodeId === node.id ? "active" : ""} ${highlightedNodeIds.includes(node.id) ? "highlighted" : ""}`}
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
            r={4 + Math.min(node.degree, 4) + Math.min(node.crossSystemDegree, 2)}
            className={`atlas-node-dot ${node.truthState} ${node.crossSystemDegree > 0 ? "bridge" : ""} ${
              (tensionNodeStrength[node.id] ?? 0) > 0 ? "tension" : ""
            }`}
            style={
              (tensionNodeStrength[node.id] ?? 0) > 0
                ? { ["--tension-strength" as string]: String(Math.min(tensionNodeStrength[node.id] ?? 0, 4)) }
                : undefined
            }
          />
          <text x={node.x} y={node.y - 7} textAnchor="middle" className="atlas-node-text">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function colorForCluster(clusterKey: string) {
  switch (clusterKey) {
    case "ideas":
      return "#d6e7ff";
    case "practices":
      return "#f4ddbd";
    case "anchors":
      return "#dcefdc";
    default:
      return "#e5e0f5";
  }
}

function clusterKeyForNodeType(nodeType: string) {
  if (["concept", "principle", "claim", "interpretation", "objection", "question"].includes(nodeType)) {
    return "ideas";
  }

  if (["practice", "ritual", "event"].includes(nodeType)) {
    return "practices";
  }

  if (["entity", "person", "place", "text", "value"].includes(nodeType)) {
    return "anchors";
  }

  return "other";
}

function clusterLabelForNodeType(nodeType: string) {
  switch (clusterKeyForNodeType(nodeType)) {
    case "ideas":
      return "Claims and concepts";
    case "practices":
      return "Practices and rituals";
    case "anchors":
      return "Texts, people, and places";
    default:
      return "Other nodes";
  }
}
