import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useNode, useUpdateNode } from "../hooks/useBeliefAtlas";
import { updateNodeSchema, type UpdateNodeInput } from "../lib/validation";

export function EditNodePage() {
  const { nodeId = "" } = useParams();
  const node = useNode(nodeId);
  const updateNode = useUpdateNode();
  const navigate = useNavigate();
  const [form, setForm] = useState<UpdateNodeInput | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (node.data) {
      setForm({
        id: node.data.id,
        title: node.data.title,
        summary: node.data.summary ?? "",
        body: node.data.body,
        truthState: node.data.truthState,
        status: node.data.status as UpdateNodeInput["status"],
        changeSummary: "",
      });
    }
  }, [node.data]);

  const validation = useMemo(() => (form ? updateNodeSchema.safeParse(form) : null), [form]);
  const fieldErrors =
    validation && !validation.success ? validation.error.flatten().fieldErrors : {};

  if (node.isLoading || !form) {
    return (
      <LoadingState
        title="Loading node editor"
        description="Fetching the current node body and revision context."
      />
    );
  }

  if (node.isError || !node.data) {
    return (
      <ErrorState
        title="Editor unavailable"
        description="That node could not be loaded for editing."
      />
    );
  }

  const nodeData = node.data;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = updateNodeSchema.safeParse(form);
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before saving.");
      return;
    }

    try {
      await updateNode.mutateAsync(parsed.data);
      navigate(`/nodes/${nodeData.id}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to save node.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Edit Node</span>
        <h1>{nodeData.title}</h1>
        <p className="lede">
          Save graph changes with a revision summary so canonical edits stay auditable.
        </p>
        <div className="hero-actions">
          <Link to={`/nodes/${nodeData.id}`} className="button button-secondary">
            Back to node
          </Link>
        </div>
      </div>

      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Title</span>
          <input
            aria-label="Title"
            value={form.title}
            onChange={(event) =>
              setForm((current) => (current ? { ...current, title: event.target.value } : current))
            }
          />
          {fieldErrors.title ? <small className="field-error">{fieldErrors.title[0]}</small> : null}
        </label>

        <label className="field">
          <span>Summary</span>
          <textarea
            aria-label="Summary"
            rows={3}
            value={form.summary}
            onChange={(event) =>
              setForm((current) => (current ? { ...current, summary: event.target.value } : current))
            }
          />
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Truth State</span>
            <select
              aria-label="Truth State"
              value={form.truthState}
              onChange={(event) =>
                setForm((current) =>
                  current
                    ? { ...current, truthState: event.target.value as UpdateNodeInput["truthState"] }
                    : current,
                )
              }
            >
              <option value="canonical">Canonical</option>
              <option value="interpretive">Interpretive</option>
              <option value="speculative">Speculative</option>
              <option value="contested">Contested</option>
              <option value="deprecated">Deprecated</option>
              <option value="comparative">Comparative</option>
            </select>
          </label>

          <label className="field">
            <span>Status</span>
            <select
              aria-label="Status"
              value={form.status}
              onChange={(event) =>
                setForm((current) =>
                  current ? { ...current, status: event.target.value as UpdateNodeInput["status"] } : current,
                )
              }
            >
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
              <option value="removed">Removed</option>
            </select>
          </label>
        </div>

        <label className="field">
          <span>Body</span>
          <textarea
            aria-label="Body"
            rows={12}
            value={form.body}
            onChange={(event) =>
              setForm((current) => (current ? { ...current, body: event.target.value } : current))
            }
          />
          {fieldErrors.body ? <small className="field-error">{fieldErrors.body[0]}</small> : null}
        </label>

        <label className="field">
          <span>Change Summary</span>
          <input
            aria-label="Change Summary"
            value={form.changeSummary}
            onChange={(event) =>
              setForm((current) =>
                current ? { ...current, changeSummary: event.target.value } : current,
              )
            }
          />
          {fieldErrors.changeSummary ? (
            <small className="field-error">{fieldErrors.changeSummary[0]}</small>
          ) : null}
        </label>

        {submitError ? <div className="field-error-banner">{submitError}</div> : null}

        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={updateNode.isPending}>
            {updateNode.isPending ? "Saving..." : "Save node revision"}
          </button>
        </div>
      </form>
    </section>
  );
}
