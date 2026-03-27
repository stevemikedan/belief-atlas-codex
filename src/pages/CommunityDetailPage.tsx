import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import {
  useCommunity,
  useCreatePost,
  useFollowCommunity,
  useMe,
  useUnfollowCommunity,
} from "../hooks/useBeliefAtlas";

export function CommunityDetailPage() {
  const { communitySlug = "" } = useParams();
  const community = useCommunity(communitySlug);
  const createPost = useCreatePost();
  const me = useMe();
  const followCommunity = useFollowCommunity();
  const unfollowCommunity = useUnfollowCommunity();
  const data = community.data;
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  const communityData = data;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    if (title.trim().length < 2 || body.trim().length < 10) {
      setSubmitError("Title and body need a bit more substance.");
      return;
    }

    try {
      await createPost.mutateAsync({
        communityId: communityData.id,
        title,
        body,
        postType: "discussion",
      });
      setTitle("");
      setBody("");
      await community.refetch();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create post.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">{data.scope}</span>
        <h1>{communityData.title}</h1>
        <p>{communityData.description}</p>
        <div className="hero-actions">
          <span className="muted">{communityData.followerCount} followers</span>
          {me.data ? (
            <button
              type="button"
              className={communityData.viewerFollowing ? "button button-secondary" : "button button-primary"}
              onClick={async () => {
                if (communityData.viewerFollowing) {
                  await unfollowCommunity.mutateAsync(communityData.id);
                } else {
                  await followCommunity.mutateAsync(communityData.id);
                }
                await community.refetch();
              }}
              disabled={followCommunity.isPending || unfollowCommunity.isPending}
            >
              {communityData.viewerFollowing ? "Following" : "Follow community"}
            </button>
          ) : null}
        </div>
      </div>
      <form className="panel stack" onSubmit={onSubmit}>
        <span className="eyebrow">Start A Thread</span>
        <label className="field">
          <span>Title</span>
          <input aria-label="Post Title" value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="field">
          <span>Body</span>
          <textarea aria-label="Post Body" rows={4} value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={createPost.isPending}>
            {createPost.isPending ? "Posting..." : "Create post"}
          </button>
        </div>
      </form>
      {communityData.posts.length ? (
        <div className="stack">
          {communityData.posts.map((post) => (
            <article key={post.id} className="card">
              <div className="card-header">
                <strong>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                </strong>
                <span className="muted">
                  {post.authorHandle ? <Link to={`/profiles/${post.authorHandle}`}>{post.author}</Link> : post.author} | Score {post.score}
                </span>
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
