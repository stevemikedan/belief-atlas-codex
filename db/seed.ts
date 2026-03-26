import { createDb } from "./client";
import { loadEnvironment } from "./env";
import { communities, nodes, pages, systemMemberships, systems, users } from "./schema";

async function seed() {
  loadEnvironment();
  const db = createDb();

  const adminId = "00000000-0000-4000-8000-000000000001";
  const altTheismId = "11111111-1111-4111-8111-111111111111";
  const civicPluralismId = "22222222-2222-4222-8222-222222222222";

  await db.insert(users).values({
    id: adminId,
    email: "admin@beliefatlas.local",
    passwordHash: "development-only",
    platformRole: "admin",
  }).onConflictDoNothing();

  await db.insert(systems).values([
    {
      id: altTheismId,
      slug: "alt-theism",
      name: "Alt-Theism",
      subtitle: "A recursive spiritual framework",
      description:
        "Builds a layered worldview from self-reflection, ritual, and comparative metaphysics.",
      founderUserId: adminId,
      status: "active",
      visibility: "public",
      systemType: "hybrid",
      canonicalSummary:
        "Alt-Theism treats belief as a layered atlas of practices, claims, and interpretive branches.",
      originStory:
        "Alt-Theism emerged from attempts to reconcile ritual continuity with a modern, recursive theory of meaning.",
      governanceModel: "founder-stewarded",
    },
    {
      id: civicPluralismId,
      slug: "civic-pluralism",
      name: "Civic Pluralism",
      subtitle: "A public ethics of overlap and coexistence",
      description:
        "Frames political belonging around negotiated pluralism, civic duty, and institutional humility.",
      founderUserId: adminId,
      status: "active",
      visibility: "public",
      systemType: "political",
      canonicalSummary:
        "Civic Pluralism treats shared life as an ongoing negotiation across irreducible differences.",
      originStory:
        "It grew from attempts to formalize coexistence in multi-belief democratic societies.",
      governanceModel: "editorial council",
    },
  ]).onConflictDoNothing();

  await db.insert(systemMemberships).values([
    {
        id: "50000000-0000-4000-8000-000000000001",
      systemId: altTheismId,
      userId: adminId,
      role: "steward",
    },
    {
        id: "50000000-0000-4000-8000-000000000002",
      systemId: civicPluralismId,
      userId: adminId,
      role: "steward",
    },
  ]).onConflictDoNothing();

  await db.insert(pages).values([
    {
      id: "60000000-0000-4000-8000-000000000001",
      systemId: altTheismId,
      slug: "alt-theism-overview",
      title: "Alt-Theism Overview",
      pageType: "overview",
      body:
        "Alt-Theism begins with the claim that beliefs form navigable structures rather than isolated propositions.",
      status: "published",
      truthState: "canonical",
      authoredBy: adminId,
      updatedBy: adminId,
    },
    {
      id: "60000000-0000-4000-8000-000000000002",
      systemId: civicPluralismId,
      slug: "civic-pluralism-overview",
      title: "Civic Pluralism Overview",
      pageType: "overview",
      body:
        "Civic Pluralism argues that legitimacy arises from institutions capable of protecting coexistence without flattening difference.",
      status: "published",
      truthState: "comparative",
      authoredBy: adminId,
      updatedBy: adminId,
    },
  ]).onConflictDoNothing();

  await db.insert(nodes).values([
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      systemId: altTheismId,
      nodeType: "concept",
      slug: "recursive-selfhood",
      title: "Recursive selfhood",
      summary: "The self as both observer and participant in belief formation.",
      body: "A concept describing the self as both observer and participant in belief formation.",
      truthState: "canonical",
      status: "published",
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      systemId: civicPluralismId,
      nodeType: "principle",
      slug: "reciprocity",
      title: "Reciprocity",
      summary: "Mutual obligation constrains legitimate power.",
      body:
        "A principle that mutual obligation constrains legitimate power in plural settings.",
      truthState: "canonical",
      status: "published",
      createdBy: adminId,
      updatedBy: adminId,
    },
  ]).onConflictDoNothing();

  await db.insert(communities).values([
    {
      id: "33333333-3333-4333-8333-333333333333",
      slug: "alt-theism-forum",
      title: "Alt-Theism Forum",
      description: "Discussion around practice, canon revisions, and branch interpretation.",
      scopeType: "system",
      scopeId: altTheismId,
      createdBy: adminId,
      visibility: "public",
    },
    {
      id: "44444444-4444-4444-8444-444444444444",
      slug: "civic-pluralism-hall",
      title: "Civic Pluralism Hall",
      description: "Debates and comparative discussion around public ethics and institutions.",
      scopeType: "system",
      scopeId: civicPluralismId,
      createdBy: adminId,
      visibility: "public",
    },
  ]).onConflictDoNothing();

  console.log("Belief Atlas seed completed.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
