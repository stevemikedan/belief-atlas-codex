import { FormEvent, useEffect, useState } from "react";
import { ErrorState, LoadingState } from "../components/QueryStates";
import { useMe, useUpdatePrivacy } from "../hooks/useBeliefAtlas";

export function PrivacySettingsPage() {
  const me = useMe();
  const updatePrivacy = useUpdatePrivacy();
  const [allowGeoAffinity, setAllowGeoAffinity] = useState(false);
  const [geoPrecision, setGeoPrecision] = useState<"country" | "region" | "city">("region");
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (me.data) {
      setAllowGeoAffinity(me.data.profile.allowGeoAffinity);
      if (
        me.data.profile.geoPrecision === "country" ||
        me.data.profile.geoPrecision === "region" ||
        me.data.profile.geoPrecision === "city"
      ) {
        setGeoPrecision(me.data.profile.geoPrecision);
      }
    }
  }, [me.data]);

  if (me.isLoading) {
    return <LoadingState title="Loading privacy settings" description="Fetching your privacy preferences." />;
  }

  if (me.isError || !me.data) {
    return <ErrorState title="Privacy settings unavailable" description="Your privacy settings could not be loaded." />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    try {
      await updatePrivacy.mutateAsync({
        allowGeoAffinity,
        geoPrecision,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to update privacy settings.");
    }
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <span className="eyebrow">Settings</span>
        <h1>Privacy Settings</h1>
        <p className="lede">Control whether your activity contributes to geo-affinity surfaces and how precise that signal can be.</p>
      </div>
      <form className="panel stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Geo Affinity Participation</span>
          <select
            aria-label="Geo Affinity Participation"
            value={allowGeoAffinity ? "enabled" : "disabled"}
            onChange={(event) => setAllowGeoAffinity(event.target.value === "enabled")}
          >
            <option value="disabled">Disabled</option>
            <option value="enabled">Enabled</option>
          </select>
        </label>
        <label className="field">
          <span>Geo Precision</span>
          <select
            aria-label="Geo Precision"
            value={geoPrecision}
            onChange={(event) => setGeoPrecision(event.target.value as "country" | "region" | "city")}
          >
            <option value="country">Country</option>
            <option value="region">Region</option>
            <option value="city">City</option>
          </select>
        </label>
        {submitError ? <div className="field-error-banner">{submitError}</div> : null}
        <div className="hero-actions">
          <button type="submit" className="button button-primary" disabled={updatePrivacy.isPending}>
            {updatePrivacy.isPending ? "Saving..." : "Save privacy settings"}
          </button>
        </div>
      </form>
    </section>
  );
}
