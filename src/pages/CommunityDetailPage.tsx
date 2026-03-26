import { useParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useCommunity } from "../hooks/useBeliefAtlas";

export function CommunityDetailPage() {
  const { communitySlug = "" } = useParams();
  const community = useCommunity(communitySlug);
  const data = community.data;

  if (community.isLoading) {
    return (
      <LoadingState
        title="Loading community"
        description="Fetching community details and posts."
      />
    );
  }

  if (community.isError || !data) {
    return (
      <ErrorState
        title="Community could not load"
        description="That community is missing or unavailable right now."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">{data.scope}</span>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </div>
      {data.posts.length ? (
        <div className="stack">
          {data.posts.map((post) => (
            <article key={post.id} className="card">
              <div className="card-header">
                <strong>{post.title}</strong>
                <span className="muted">{post.author}</span>
              </div>
              <p>{post.excerpt}</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No posts yet"
          description="Be the first person to start the discussion in this community."
        />
      )}
    </section>
  );
}
