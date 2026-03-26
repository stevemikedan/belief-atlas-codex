import { useState } from "react";
import { useCompare } from "../hooks/useBeliefAtlas";

export function ComparePage() {
  const [left, setLeft] = useState("alt-theism");
  const [right, setRight] = useState("civic-pluralism");
  const comparison = useCompare(left, right);

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Compare</span>
        <h1>Contrast systems across governance, canon, and practice.</h1>
        <div className="compare-controls">
          <input value={left} onChange={(event) => setLeft(event.target.value)} aria-label="Left system slug" />
          <input value={right} onChange={(event) => setRight(event.target.value)} aria-label="Right system slug" />
        </div>
      </div>
      <div className="panel stack">
        {comparison.data?.dimensions.map((dimension) => (
          <div key={dimension.label} className="compare-row">
            <strong>{dimension.label}</strong>
            <span>{dimension.left}</span>
            <span>{dimension.right}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
