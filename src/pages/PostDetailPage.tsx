import { useParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { usePost } from "../hooks/useBeliefAtlas";

export function PostDetailPage() {
  const { postId = "" } = useParams();
  const post = usePost(postId);
  const data = post.data;

  if (post.isLoading) {
    return <LoadingState title="Loading post" description="Fetching thread detail and comments." />;
  }

  if (post.isError || !data) {
    return <ErrorState title="Post could not load" description="That thread is missing or unavailable right now." />;
  }

  return (
    <section className="stack-lg">
      <article className="panel stack">
        <span className="eyebrow">{data.postType}</span>
        <h1>{data.title}</h1>
        <p className="muted">
          {data.author} • {data.community.title}
        </p>
        <p>{data.body}</p>
      </article>

      {data.comments.length ? (
        <div className="stack">
          {data.comments.map((comment) => (
            <article key={comment.id} className="card">
              <div className="card-header">
                <strong>{comment.author}</strong>
              </div>
              <p>{comment.body}</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No comments yet" description="Replies will appear here as this discussion grows." />
      )}
    </section>
  );
}
