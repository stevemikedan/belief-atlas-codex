import { useParams } from "react-router-dom";
import { useCommunity } from "../hooks/useBeliefAtlas";

export function CommunityDetailPage() {
  const { communitySlug = "" } = useParams();
  const community = useCommunity(communitySlug);
  const data = community.data;

  if (!data) {
    return <section className="panel">Loading community...</section>;
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">{data.scope}</span>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </div>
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
    </section>
  );
}
