import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useSearch } from "../hooks/useBeliefAtlas";

export function SearchPage() {
  const [submitted, setSubmitted] = useState("belief");
  const [draft, setDraft] = useState("belief");
  const results = useSearch(submitted);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(draft);
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Search</span>
        <h1>Find systems, pages, nodes, and communities</h1>
        <form className="search-form" onSubmit={onSubmit}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Search Belief Atlas" />
          <button type="submit" className="button button-primary">
            Search
          </button>
        </form>
      </div>
      {results.isLoading ? (
        <LoadingState
          title="Searching Belief Atlas"
          description="Gathering matching systems, pages, and nodes."
        />
      ) : results.isError ? (
        <ErrorState
          title="Search could not load"
          description="Search is unavailable right now."
        />
      ) : !results.data ||
        (!results.data.systems.length &&
          !results.data.pages.length &&
          !results.data.nodes.length &&
          !results.data.communities.length) ? (
        <EmptyState
          title="No results"
          description="Try a broader concept, system name, or page title."
        />
      ) : (
        <div className="content-grid">
          <div className="panel stack">
            <h2>Systems</h2>
            {results.data.systems.map((system) => (
              <Link key={system.id} to={`/systems/${system.slug}`} className="list-link">
                {system.name}
              </Link>
            ))}
          </div>
          <div className="panel stack">
            <h2>Pages</h2>
            {results.data.pages.map((page) => (
              <Link key={page.slug} to={`/pages/${page.slug}`} className="list-link">
                {page.title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
