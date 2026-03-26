type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="panel stack">
      <span className="eyebrow">Planned Surface</span>
      <h1>{title}</h1>
      <p className="lede">{description}</p>
    </section>
  );
}
