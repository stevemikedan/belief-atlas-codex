import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import {
  useCreateComment,
  useCreateReport,
  useMe,
  usePost,
  useVoteOnPost,
} from "../hooks/useBeliefAtlas";

export function PostDetailPage() {
  const { postId = "" } = useParams();
  const post = usePost(postId);
  const me = useMe();
  const createReport = useCreateReport();
  const createComment = useCreateComment();
  const voteOnPost = useVoteOnPost();
  const data = post.data;
  const [reasonCode, setReasonCode] = useState("misinformation");
  const [details, setDetails] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (post.isLoading) {
    return <LoadingState title="Loading post" description="Fetching thread detail and comments." />;
  }

  if (post.isError || !data) {
    return (
      <ErrorState
        title="Post could not load"
        description="That thread is missing or unavailable right now."
      />
    );
  }

  const postData = data;

  async function onReportSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    try {
      await createReport.mutateAsync({
        targetType: "post",
        targetId: postData.id,
        reasonCode: reasonCode as "spam" | "abuse" | "misinformation" | "copyright" | "other",
        details,
      });
      setDetails("");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to submit report.");
    }
  }

  async function onCommentSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    try {
      await createComment.mutateAsync({
        postId: postData.id,
        body: commentBody,
      });
      setCommentBody("");
      await post.refetch();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to add comment.");
    }
  }

  async function onVote(value: -1 | 1) {
    setSubmitError(null);

    try {
      await voteOnPost.mutateAsync({
        postId: postData.id,
        value,
      });
      await post.refetch();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to register vote.");
    }
  }

  return (
    <section className="stack-lg">
      <article className="panel stack">
        <span className="eyebrow">{postData.postType}</span>
        <h1>{postData.title}</h1>
        <p className="muted">
          {postData.authorHandle ? <Link to={`/profiles/${postData.authorHandle}`}>{postData.author}</Link> : postData.author} | {postData.community.title}
        </p>
        <p>{postData.body}</p>
        <div className="hero-actions">
          <span className="muted">Score {postData.score}</span>
          {me.data ? (
            <>
              <button
                type="button"
                className={postData.viewerVote === 1 ? "button button-primary" : "button button-secondary"}
                onClick={() => onVote(1)}
                disabled={voteOnPost.isPending}
              >
                Upvote
              </button>
              <button
                type="button"
                className={postData.viewerVote === -1 ? "button button-primary" : "button button-secondary"}
                onClick={() => onVote(-1)}
                disabled={voteOnPost.isPending}
              >
                Downvote
              </button>
            </>
          ) : null}
        </div>
      </article>

      {me.data ? (
        <form className="panel stack" onSubmit={onCommentSubmit}>
          <span className="eyebrow">Reply</span>
          <label className="field">
            <span>Comment</span>
            <textarea
              aria-label="Comment Body"
              rows={4}
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
            />
          </label>
          {submitError ? <div className="field-error-banner">{submitError}</div> : null}
          <div className="hero-actions">
            <button type="submit" className="button button-primary" disabled={createComment.isPending}>
              {createComment.isPending ? "Posting..." : "Post reply"}
            </button>
          </div>
        </form>
      ) : null}

      {me.data ? (
        <form className="panel stack" onSubmit={onReportSubmit}>
          <span className="eyebrow">Report Post</span>
          <label className="field">
            <span>Reason</span>
            <select
              aria-label="Report Reason"
              value={reasonCode}
              onChange={(event) => setReasonCode(event.target.value)}
            >
              <option value="misinformation">Misinformation</option>
              <option value="spam">Spam</option>
              <option value="abuse">Abuse</option>
              <option value="copyright">Copyright</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="field">
            <span>Details</span>
            <textarea
              aria-label="Report Details"
              rows={3}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
            />
          </label>
          <div className="hero-actions">
            <button type="submit" className="button button-secondary" disabled={createReport.isPending}>
              {createReport.isPending ? "Submitting..." : "Submit report"}
            </button>
          </div>
        </form>
      ) : null}

      {postData.comments.length ? (
        <div className="stack">
          {postData.comments.map((comment) => (
            <article key={comment.id} className="card">
              <div className="card-header">
                <strong>
                  {comment.authorHandle ? <Link to={`/profiles/${comment.authorHandle}`}>{comment.author}</Link> : comment.author}
                </strong>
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
