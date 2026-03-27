import { FormEvent, useEffect, useState } from "react";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useMe, useUpdateProfile } from "../hooks/useBeliefAtlas";

export function ProfileSettingsPage() {
  const me = useMe();
  const updateProfile = useUpdateProfile();
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (me.data) {
      setHandle(me.data.profile.handle);
      setDisplayName(me.data.profile.displayName);
      setBio(me.data.profile.bio ?? "");
    }
  }, [me.data]);

  if (me.isLoading) {
    return <LoadingState title="Loading profile settings" description="Fetching your editable profile." />;
  }

  if (me.isError || !me.data) {
    return <ErrorState title="Profile settings unavailable" description="Your profile could not be loaded." />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    try {
      await updateProfile.mutateAsync({
        handle: handle.toLowerCase(),
        displayName,
        bio,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to update profile.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Settings</span>
        <h1>Profile Settings</h1>
        <p className="lede">Update how you appear across systems, communities, and discussion threads.</p>
      </div>
      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Handle</span>
          <input aria-label="Handle" value={handle} onChange={(event) => setHandle(event.target.value.toLowerCase())} />
        </label>
        <label className="field">
          <span>Display Name</span>
          <input aria-label="Display Name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
        </label>
        <label className="field">
          <span>Bio</span>
          <textarea aria-label="Bio" rows={5} value={bio} onChange={(event) => setBio(event.target.value)} />
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </section>
  );
}
