import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { usePage, useUpdatePage } from "../hooks/useBeliefAtlas";
import { updatePageSchema, type UpdatePageInput } from "../lib/validation";

export function EditPagePage() {
  const { pageSlug = "" } = useParams();
  const page = usePage(pageSlug);
  const updatePage = useUpdatePage();
  const navigate = useNavigate();
  const [form, setForm] = useState<UpdatePageInput | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (page.data) {
      setForm({
        id: page.data.id,
        title: page.data.title,
        body: page.data.body,
        truthState: page.data.truthState,
        status: page.data.status as UpdatePageInput["status"],
        changeSummary: "",
      });
    }
  }, [page.data]);

  const validation = useMemo(() => (form ? updatePageSchema.safeParse(form) : null), [form]);
  const fieldErrors =
    validation && !validation.success ? validation.error.flatten().fieldErrors : {};

  if (page.isLoading || !form) {
    return (
      <LoadingState
        title="Loading page editor"
        description="Fetching the current page body and revision context."
      />
    );
  }

  if (page.isError || !page.data) {
    return (
      <ErrorState
        title="Editor unavailable"
        description="That page could not be loaded for editing."
      />
    );
  }

  const pageData = page.data;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = updatePageSchema.safeParse(form);
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before saving.");
      return;
    }

    try {
      await updatePage.mutateAsync(parsed.data);
      navigate(`/pages/${pageData.slug}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to save page.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Edit Page</span>
        <h1>{pageData.title}</h1>
        <p className="lede">
          Save canonical edits with a change summary so the revision history stays legible.
        </p>
        <div className="hero-actions">
          <Link to={`/pages/${pageData.slug}`} className="button button-secondary">
            Back to page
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

        <div className="form-grid">
          <label className="field">
            <span>Truth State</span>
            <select
              aria-label="Truth State"
              value={form.truthState}
              onChange={(event) =>
                setForm((current) =>
                  current
                    ? {
                        ...current,
                        truthState: event.target.value as UpdatePageInput["truthState"],
                      }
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
                  current
                    ? { ...current, status: event.target.value as UpdatePageInput["status"] }
                    : current,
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
          <button type="submit" className="button button-primary" disabled={updatePage.isPending}>
            {updatePage.isPending ? "Saving..." : "Save revision"}
          </button>
        </div>
      </form>
    </section>
  );
}
