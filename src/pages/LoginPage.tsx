import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLogin } from "../hooks/useBeliefAtlas";
import { loginSchema } from "../lib/validation";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const login = useLogin();
  const navigate = useNavigate();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setSubmitError("Enter a valid email and password.");
      return;
    }

    try {
      await login.mutateAsync(parsed.data);
      navigate("/dashboard");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to log in.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Login</span>
        <h1>Sign in to Belief Atlas</h1>
      </div>
      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Email</span>
          <input aria-label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input aria-label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={login.isPending}>
            {login.isPending ? "Signing in..." : "Login"}
          </button>
        </div>
      </form>
    </section>
  );
}
