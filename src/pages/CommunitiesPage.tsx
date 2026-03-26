import { CommunityCard } from "../components/cards";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useCommunities } from "../hooks/useBeliefAtlas";

export function CommunitiesPage() {
  const communities = useCommunities();

  if (communities.isLoading) {
    return (
      <LoadingState
        title="Loading communities"
        description="Fetching discussion spaces across Belief Atlas."
      />
    );
  }

  if (communities.isError) {
    return (
      <ErrorState
        title="Communities could not load"
        description="Community data is unavailable right now."
      />
    );
  }

  if (!communities.data?.length) {
    return (
      <EmptyState
        title="No communities yet"
        description="Communities will appear here when systems create discussion spaces."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Communities</span>
          <h1>Discussion spaces across systems, nodes, and regions</h1>
        </div>
      </div>
      <div className="card-grid two-up">
        {communities.data?.map((community) => (
          <CommunityCard key={community.id} community={community} />
        ))}
      </div>
    </section>
  );
}
