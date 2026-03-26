import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateSystem } from "../hooks/useBeliefAtlas";
import { createSystemSchema, type CreateSystemInput } from "../lib/validation";

const initialForm: CreateSystemInput = {
  name: "",
  slug: "",
  subtitle: "",
  description: "",
  systemType: "custom",
  visibility: "public",
  canonicalSummary: "",
  originStory: "",
  governanceModel: "",
};

export function CreateSystemPage() {
  const [form, setForm] = useState<CreateSystemInput>(initialForm);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createSystem = useCreateSystem();
  const navigate = useNavigate();

  const validation = useMemo(() => createSystemSchema.safeParse(form), [form]);
  const fieldErrors = !validation.success ? validation.error.flatten().fieldErrors : {};

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = createSystemSchema.safeParse(form);
    if (!parsed.success) {
      setSubmitError("Please fix the highlighted fields before continuing.");
      return;
    }

    try {
      const result = await createSystem.mutateAsync(parsed.data);
      navigate(`/systems/${result.system.slug}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create system.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Create System</span>
        <h1>Start a new worldview system</h1>
        <p className="lede">
          This is the first interactive creator flow. It creates the system record and assigns the creator as steward.
        </p>
      </div>

      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Name</span>
          <input
            aria-label="Name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          {fieldErrors.name ? <small className="field-error">{fieldErrors.name[0]}</small> : null}
        </label>

        <label className="field">
          <span>Slug</span>
          <input
            aria-label="Slug"
            value={form.slug}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                slug: event.target.value.toLowerCase().replace(/\s+/g, "-"),
              }))
            }
          />
          {fieldErrors.slug ? <small className="field-error">{fieldErrors.slug[0]}</small> : null}
        </label>

        <label className="field">
          <span>Subtitle</span>
          <input
            aria-label="Subtitle"
            value={form.subtitle}
            onChange={(event) =>
              setForm((current) => ({ ...current, subtitle: event.target.value }))
            }
          />
          {fieldErrors.subtitle ? <small className="field-error">{fieldErrors.subtitle[0]}</small> : null}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea
            aria-label="Description"
            rows={4}
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
          />
          {fieldErrors.description ? <small className="field-error">{fieldErrors.description[0]}</small> : null}
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Type</span>
            <select
              aria-label="Type"
              value={form.systemType}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  systemType: event.target.value as CreateSystemInput["systemType"],
                }))
              }
            >
              <option value="custom">Custom</option>
              <option value="hybrid">Hybrid</option>
              <option value="philosophical">Philosophical</option>
              <option value="religious">Religious</option>
              <option value="political">Political</option>
              <option value="speculative">Speculative</option>
              <option value="fictional">Fictional</option>
            </select>
          </label>

          <label className="field">
            <span>Visibility</span>
            <select
              aria-label="Visibility"
              value={form.visibility}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  visibility: event.target.value as CreateSystemInput["visibility"],
                }))
              }
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>
          </label>
        </div>

        <label className="field">
          <span>Canonical Summary</span>
          <textarea
            aria-label="Canonical Summary"
            rows={3}
            value={form.canonicalSummary}
            onChange={(event) =>
              setForm((current) => ({ ...current, canonicalSummary: event.target.value }))
            }
          />
        </label>

        <label className="field">
          <span>Origin Story</span>
          <textarea
            aria-label="Origin Story"
            rows={4}
            value={form.originStory}
            onChange={(event) =>
              setForm((current) => ({ ...current, originStory: event.target.value }))
            }
          />
        </label>

        <label className="field">
          <span>Governance Model</span>
          <input
            aria-label="Governance Model"
            value={form.governanceModel}
            onChange={(event) =>
              setForm((current) => ({ ...current, governanceModel: event.target.value }))
            }
          />
        </label>

        {submitError ? <div className="field-error-banner">{submitError}</div> : null}

        <div className="hero-actions">
          <button
            type="submit"
            className="button button-primary"
            disabled={createSystem.isPending}
          >
            {createSystem.isPending ? "Creating..." : "Create system"}
          </button>
        </div>
      </form>
    </section>
  );
}
