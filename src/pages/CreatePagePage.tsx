import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreatePage, useSystems } from "../hooks/useBeliefAtlas";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryStates";
import { createPageSchema, type CreatePageInput } from "../lib/validation";

const initialForm: CreatePageInput = {
  systemId: "",
  title: "",
  slug: "",
  pageType: "overview",
  body: "",
  truthState: "canonical",
  status: "draft",
};

export function CreatePagePage() {
  const [form, setForm] = useState<CreatePageInput>(initialForm);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const systems = useSystems();
  const createPage = useCreatePage();
  const navigate = useNavigate();

  const validation = useMemo(() => createPageSchema.safeParse(form), [form]);
  const fieldErrors = !validation.success ? validation.error.flatten().fieldErrors : {};

  if (systems.isLoading) {
    return <LoadingState title="Loading systems" description="Preparing the page creation form." />;
  }

  if (systems.isError) {
    return <ErrorState title="Create page unavailable" description="System options could not load." />;
  }

  if (!systems.data?.length) {
    return <EmptyState title="No systems yet" description="Create a system before adding pages." />;
  }

  const availableSystems = systems.data;
  const selectedSystemId = form.systemId || availableSystems[0].id;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = createPageSchema.safeParse({ ...form, systemId: selectedSystemId });
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before continuing.");
      return;
    }

    try {
      const result = await createPage.mutateAsync(parsed.data);
      navigate(`/pages/${result.page.slug}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create page.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Create Page</span>
        <h1>Author canonical or editorial pages</h1>
        <p className="lede">Pages are the calm, readable canon layer of Belief Atlas.</p>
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

        <label className="field">
          <span>Title</span>
          <input aria-label="Title" value={form.title} onChange={(event) => setForm((c) => ({ ...c, title: event.target.value }))} />
          {fieldErrors.title ? <small className="field-error">{fieldErrors.title[0]}</small> : null}
        </label>

        <label className="field">
          <span>Slug</span>
          <input
            aria-label="Slug"
            value={form.slug}
            onChange={(event) =>
              setForm((c) => ({ ...c, slug: event.target.value.toLowerCase().replace(/\s+/g, "-") }))
            }
          />
          {fieldErrors.slug ? <small className="field-error">{fieldErrors.slug[0]}</small> : null}
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Page Type</span>
            <select aria-label="Page Type" value={form.pageType} onChange={(event) => setForm((c) => ({ ...c, pageType: event.target.value as CreatePageInput["pageType"] }))}>
              <option value="overview">Overview</option>
              <option value="doctrine">Doctrine</option>
              <option value="glossary">Glossary</option>
              <option value="timeline">Timeline</option>
              <option value="debate">Debate</option>
              <option value="founder_note">Founder Note</option>
              <option value="faq">FAQ</option>
              <option value="essay">Essay</option>
              <option value="comparison">Comparison</option>
            </select>
          </label>

          <label className="field">
            <span>Truth State</span>
            <select aria-label="Truth State" value={form.truthState} onChange={(event) => setForm((c) => ({ ...c, truthState: event.target.value as CreatePageInput["truthState"] }))}>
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
            <select aria-label="Status" value={form.status} onChange={(event) => setForm((c) => ({ ...c, status: event.target.value as CreatePageInput["status"] }))}>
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
          <textarea aria-label="Body" rows={10} value={form.body} onChange={(event) => setForm((c) => ({ ...c, body: event.target.value }))} />
          {fieldErrors.body ? <small className="field-error">{fieldErrors.body[0]}</small> : null}
        </label>

        {submitError ? <div className="field-error-banner">{submitError}</div> : null}

        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={createPage.isPending}>
            {createPage.isPending ? "Creating..." : "Create page"}
          </button>
        </div>
      </form>
    </section>
  );
}
