import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useCompare, useSystems } from "../hooks/useBeliefAtlas";

export function ComparePage() {
  const systems = useSystems();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialLeft = searchParams.get("left") ?? "alt-theism";
  const initialRight = searchParams.get("right") ?? "civic-pluralism";

  const [left, setLeft] = useState(initialLeft);
  const [right, setRight] = useState(initialRight);

  useEffect(() => {
    setLeft(initialLeft);
    setRight(initialRight);
  }, [initialLeft, initialRight]);

  const comparison = useCompare(left, right);
  const hasComparison = (comparison.data?.dimensions.length ?? 0) > 0;

  const comparisonSystems = useMemo(() => {
    const bySlug = new Map((systems.data ?? []).map((system) => [system.slug, system]));
    return {
      left: bySlug.get(left),
      right: bySlug.get(right),
    };
  }, [left, right, systems.data]);

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Compare</span>
        <h1>Contrast systems across governance, canon, and cross-system proximity.</h1>
        <p className="lede">
          Use the compare surface directly, or arrive here from the atlas when a graph edge crosses
          system boundaries.
        </p>
        <div className="compare-controls">
          <label className="field">
            <span>Left system</span>
            <select
              aria-label="Left system slug"
              value={left}
              onChange={(event) => {
                const next = event.target.value;
                setLeft(next);
                setSearchParams({ left: next, right });
              }}
            >
              {(systems.data ?? []).map((system) => (
                <option key={system.id} value={system.slug}>
                  {system.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Right system</span>
            <select
              aria-label="Right system slug"
              value={right}
              onChange={(event) => {
                const next = event.target.value;
                setRight(next);
                setSearchParams({ left, right: next });
              }}
            >
              {(systems.data ?? []).map((system) => (
                <option key={system.id} value={system.slug}>
                  {system.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {systems.isLoading ? (
        <LoadingState
          title="Loading systems"
          description="Preparing the compare surface."
        />
      ) : systems.isError ? (
        <ErrorState
          title="Compare options unavailable"
          description="System options could not load."
        />
      ) : (
        <>
          <div className="card-grid two-up">
            <article className="card stack">
              <span className="eyebrow">Left</span>
              <h2>{comparisonSystems.left?.name ?? left}</h2>
              <p>{comparisonSystems.left?.description ?? "Choose a valid system to compare."}</p>
              {comparisonSystems.left ? (
                <Link className="button button-secondary" to={`/systems/${comparisonSystems.left.slug}`}>
                  Open system
                </Link>
              ) : null}
            </article>
            <article className="card stack">
              <span className="eyebrow">Right</span>
              <h2>{comparisonSystems.right?.name ?? right}</h2>
              <p>{comparisonSystems.right?.description ?? "Choose a valid system to compare."}</p>
              {comparisonSystems.right ? (
                <Link className="button button-secondary" to={`/systems/${comparisonSystems.right.slug}`}>
                  Open system
                </Link>
              ) : null}
            </article>
          </div>

          <div className="panel stack">
            {comparison.isLoading ? (
              <LoadingState
                title="Loading comparison"
                description="Building a side-by-side comparison of the selected systems."
              />
            ) : comparison.isError ? (
              <ErrorState
                title="Comparison could not load"
                description="The compare service is unavailable right now."
              />
            ) : !hasComparison ? (
              <EmptyState
                title="No comparison yet"
                description="Choose two valid systems to compare them."
              />
            ) : (
              <>
                <div className="compare-row compare-row-header">
                  <strong>Dimension</strong>
                  <strong>{comparison.data?.left?.name ?? left}</strong>
                  <strong>{comparison.data?.right?.name ?? right}</strong>
                </div>
                {comparison.data?.dimensions.map((dimension) => (
                  <div key={dimension.label} className="compare-row">
                    <strong>{dimension.label}</strong>
                    <span>{dimension.left}</span>
                    <span>{dimension.right}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}
