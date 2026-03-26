import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegister } from "../hooks/useBeliefAtlas";
import { registerSchema } from "../lib/validation";

export function RegisterPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    handle: "",
    displayName: "",
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const register = useRegister();
  const navigate = useNavigate();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setSubmitError("Please complete all fields with valid values.");
      return;
    }

    try {
      await register.mutateAsync(parsed.data);
      navigate("/dashboard");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to register.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Register</span>
        <h1>Create your Belief Atlas account</h1>
      </div>
      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Email</span>
          <input aria-label="Email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        </label>
        <label className="field">
          <span>Password</span>
          <input aria-label="Password" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
        </label>
        <label className="field">
          <span>Handle</span>
          <input aria-label="Handle" value={form.handle} onChange={(event) => setForm((current) => ({ ...current, handle: event.target.value.toLowerCase() }))} />
        </label>
        <label className="field">
          <span>Display Name</span>
          <input aria-label="Display Name" value={form.displayName} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={register.isPending}>
            {register.isPending ? "Creating account..." : "Register"}
          </button>
        </div>
      </form>
    </section>
  );
}
