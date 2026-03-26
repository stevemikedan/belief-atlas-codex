import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { useCreateNode, useSystems } from "../hooks/useBeliefAtlas";
import { createNodeSchema, type CreateNodeInput } from "../lib/validation";

const initialForm: CreateNodeInput = {
  systemId: "",
  nodeType: "concept",
  title: "",
  slug: "",
  summary: "",
  body: "",
  truthState: "canonical",
  status: "draft",
};

export function CreateNodePage() {
  const [form, setForm] = useState<CreateNodeInput>(initialForm);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const systems = useSystems();
  const createNode = useCreateNode();
  const navigate = useNavigate();

  const validation = useMemo(() => createNodeSchema.safeParse(form), [form]);
  const fieldErrors = !validation.success ? validation.error.flatten().fieldErrors : {};

  if (systems.isLoading) {
    return <LoadingState title="Loading systems" description="Preparing the node creation form." />;
  }

  if (systems.isError) {
    return <ErrorState title="Create node unavailable" description="System options could not load." />;
  }

  if (!systems.data?.length) {
    return <EmptyState title="No systems yet" description="Create a system before adding nodes." />;
  }

  const availableSystems = systems.data;
  const selectedSystemId = form.systemId || availableSystems[0].id;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = createNodeSchema.safeParse({ ...form, systemId: selectedSystemId });
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before continuing.");
      return;
    }

    try {
      const result = await createNode.mutateAsync(parsed.data);
      navigate(`/nodes/${result.node.id}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create node.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Create Node</span>
        <h1>Add a structured concept, claim, or principle</h1>
        <p className="lede">Nodes power the knowledge graph and the relationship layer of Belief Atlas.</p>
      </div>

      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>System</span>
          <select
            aria-label="System"
            value={selectedSystemId}
            onChange={(event) => setForm((current) => ({ ...current, systemId: event.target.value }))}
          >
            {availableSystems.map((system) => (
              <option key={system.id} value={system.id}>
                {system.name}
              </option>
            ))}
          </select>
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Node Type</span>
            <select aria-label="Node Type" value={form.nodeType} onChange={(event) => setForm((c) => ({ ...c, nodeType: event.target.value as CreateNodeInput["nodeType"] }))}>
              <option value="concept">Concept</option>
              <option value="claim">Claim</option>
              <option value="principle">Principle</option>
              <option value="entity">Entity</option>
              <option value="practice">Practice</option>
              <option value="ritual">Ritual</option>
              <option value="text">Text</option>
              <option value="value">Value</option>
              <option value="event">Event</option>
              <option value="person">Person</option>
              <option value="place">Place</option>
              <option value="question">Question</option>
              <option value="objection">Objection</option>
              <option value="interpretation">Interpretation</option>
            </select>
          </label>

          <label className="field">
            <span>Truth State</span>
            <select aria-label="Truth State" value={form.truthState} onChange={(event) => setForm((c) => ({ ...c, truthState: event.target.value as CreateNodeInput["truthState"] }))}>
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
            <select aria-label="Status" value={form.status} onChange={(event) => setForm((c) => ({ ...c, status: event.target.value as CreateNodeInput["status"] }))}>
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
          <span>Title</span>
          <input aria-label="Title" value={form.title} onChange={(event) => setForm((c) => ({ ...c, title: event.target.value }))} />
          {fieldErrors.title ? <small className="field-error">{fieldErrors.title[0]}</small> : null}
        </label>

        <label className="field">
          <span>Slug</span>
          <input aria-label="Slug" value={form.slug} onChange={(event) => setForm((c) => ({ ...c, slug: event.target.value.toLowerCase().replace(/\s+/g, "-") }))} />
          {fieldErrors.slug ? <small className="field-error">{fieldErrors.slug[0]}</small> : null}
        </label>

        <label className="field">
          <span>Summary</span>
          <textarea aria-label="Summary" rows={3} value={form.summary} onChange={(event) => setForm((c) => ({ ...c, summary: event.target.value }))} />
        </label>

        <label className="field">
          <span>Body</span>
          <textarea aria-label="Body" rows={10} value={form.body} onChange={(event) => setForm((c) => ({ ...c, body: event.target.value }))} />
          {fieldErrors.body ? <small className="field-error">{fieldErrors.body[0]}</small> : null}
        </label>

        {submitError ? <div className="field-error-banner">{submitError}</div> : null}

        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={createNode.isPending}>
            {createNode.isPending ? "Creating..." : "Create node"}
          </button>
        </div>
      </form>
    </section>
  );
}
