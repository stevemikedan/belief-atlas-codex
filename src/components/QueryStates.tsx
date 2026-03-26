type QueryStateProps = {
  title: string;
  description: string;
};

export function LoadingState({ title, description }: QueryStateProps) {
  return (
    <section className="panel stack" aria-live="polite">
      <span className="eyebrow">Loading</span>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
    </section>
  );
}

export function ErrorState({ title, description }: QueryStateProps) {
  return (
    <section className="panel stack" role="alert">
      <span className="eyebrow">Error</span>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
    </section>
  );
}

export function EmptyState({ title, description }: QueryStateProps) {
  return (
    <section className="panel stack">
      <span className="eyebrow">Empty</span>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
    </section>
  );
}
