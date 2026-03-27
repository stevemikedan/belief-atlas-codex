import { FormEvent, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCreateForkSystem, useSystem } from "../hooks/useBeliefAtlas";
import { createForkSystemSchema, type CreateForkSystemInput } from "../lib/validation";
import { ErrorState, LoadingState } from "../components/QueryStates";

export function CreateForkSystemPage() {
  const { systemSlug = "" } = useParams();
  const parentSystem = useSystem(systemSlug);
  const createForkSystem = useCreateForkSystem();
  const navigate = useNavigate();
  const [form, setForm] = useState<Omit<CreateForkSystemInput, "parentSystemId">>({
    name: "",
    slug: "",
    subtitle: "",
    description: "",
    systemType: "custom",
    visibility: "public",
    canonicalSummary: "",
    originStory: "",
    governanceModel: "",
    relationshipLabel: "branch_of",
    reason: "",
  });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validation = useMemo(
    () =>
      parentSystem.data
        ? createForkSystemSchema.safeParse({
            ...form,
            parentSystemId: parentSystem.data.id,
          })
        : null,
    [form, parentSystem.data],
  );
  const fieldErrors = validation && !validation.success ? validation.error.flatten().fieldErrors : {};

  if (parentSystem.isLoading) {
    return <LoadingState title="Loading parent system" description="Fetching the source system for this fork." />;
  }

  if (parentSystem.isError || !parentSystem.data) {
    return <ErrorState title="Parent system unavailable" description="This system could not be loaded for fork creation." />;
  }

  const parent = parentSystem.data;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = createForkSystemSchema.safeParse({
      ...form,
      parentSystemId: parent.id,
    });
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before continuing.");
      return;
    }

    try {
      const result = await createForkSystem.mutateAsync(parsed.data);
      navigate(`/systems/${result.system.slug}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create forked system.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Fork System</span>
        <h1>Branch from {parent.name}</h1>
        <p className="lede">Create a child system while preserving a visible relationship back to the parent worldview.</p>
      </div>

      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Name</span>
          <input aria-label="Name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          {fieldErrors.name ? <small className="field-error">{fieldErrors.name[0]}</small> : null}
        </label>
        <label className="field">
          <span>Slug</span>
          <input aria-label="Slug" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value.toLowerCase().replace(/\s+/g, "-") }))} />
          {fieldErrors.slug ? <small className="field-error">{fieldErrors.slug[0]}</small> : null}
        </label>
        <label className="field">
          <span>Subtitle</span>
          <input aria-label="Subtitle" value={form.subtitle} onChange={(event) => setForm((current) => ({ ...current, subtitle: event.target.value }))} />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea aria-label="Description" rows={4} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
        </label>
        <label className="field">
          <span>Relationship Label</span>
          <input aria-label="Relationship Label" value={form.relationshipLabel} onChange={(event) => setForm((current) => ({ ...current, relationshipLabel: event.target.value }))} />
        </label>
        <label className="field">
          <span>Reason</span>
          <textarea aria-label="Reason" rows={3} value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} />
        </label>
        <label className="field">
          <span>Canonical Summary</span>
          <textarea aria-label="Canonical Summary" rows={3} value={form.canonicalSummary} onChange={(event) => setForm((current) => ({ ...current, canonicalSummary: event.target.value }))} />
        </label>
        <label className="field">
          <span>Origin Story</span>
          <textarea aria-label="Origin Story" rows={4} value={form.originStory} onChange={(event) => setForm((current) => ({ ...current, originStory: event.target.value }))} />
        </label>
        <label className="field">
          <span>Governance Model</span>
          <input aria-label="Governance Model" value={form.governanceModel} onChange={(event) => setForm((current) => ({ ...current, governanceModel: event.target.value }))} />
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={createForkSystem.isPending}>
            {createForkSystem.isPending ? "Creating..." : "Create fork"}
          </button>
        </div>
      </form>
    </section>
  );
}
