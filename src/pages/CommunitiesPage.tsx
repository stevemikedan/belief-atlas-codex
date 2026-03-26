import { CommunityCard } from "../components/cards";
import { useCommunities } from "../hooks/useBeliefAtlas";

export function CommunitiesPage() {
  const communities = useCommunities();

  return (
    <section className="stack-lg">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Communities</span>
          <h1>Discussion spaces across systems, nodes, and regions</h1>
        </div>
      </div>
      <div className="card-grid two-up">
        {communities.data?.map((community) => (
          <CommunityCard key={community.id} community={community} />
        ))}
      </div>
    </section>
  );
}
